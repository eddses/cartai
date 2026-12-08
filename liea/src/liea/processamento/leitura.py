"""Leitura dos arquivos brutos do Comex Stat (base por NCM).

Os arquivos anuais (ex.: EXP_2024.csv, IMP_2024.csv) são publicados pelo
MDIC/SECEX em https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta
com separador ";".

Esta função apenas lê e valida. Ela não filtra, não agrega e não corrige
valores: essas operações são transformações e terão funções e testes próprios.
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

# Colunas que esperamos encontrar tanto em EXP_*.csv quanto em IMP_*.csv.
# Fonte: layout da base bruta por NCM do Comex Stat. Confirmar com o arquivo
# real e a documentação oficial quando o primeiro arquivo for baixado
# (ver docs/fontes-de-dados.md). Os arquivos de importação podem ter colunas
# adicionais (ex.: frete e seguro); colunas extras são preservadas.
COLUNAS_OBRIGATORIAS = [
    "CO_ANO",
    "CO_MES",
    "CO_NCM",
    "CO_UNID",
    "CO_PAIS",
    "SG_UF_NCM",
    "CO_VIA",
    "CO_URF",
    "QT_ESTAT",
    "KG_LIQUIDO",
    "VL_FOB",
]

# Códigos (NCM, país, via, URF...) são identificadores, não números:
# são lidos como texto para não perder zeros à esquerda (ex.: NCM "02011000").
# Apenas estas colunas são convertidas para inteiro.
COLUNAS_INTEIRAS = ["CO_ANO", "CO_MES", "QT_ESTAT", "KG_LIQUIDO", "VL_FOB"]


class FormatoInvalidoError(ValueError):
    """O arquivo não tem o formato esperado da base bruta do Comex Stat."""


def ler_csv_comexstat(caminho: str | Path, encoding: str = "utf-8-sig") -> pd.DataFrame:
    """Lê um arquivo EXP_*.csv ou IMP_*.csv do Comex Stat e valida o formato.

    Parâmetros
    ----------
    caminho:
        Caminho do arquivo bruto. O arquivo é apenas lido, nunca alterado.
    encoding:
        "utf-8-sig" lê UTF-8 e descarta um eventual BOM no início do arquivo,
        que de outro modo "grudaria" no nome da primeira coluna.

    Retorna
    -------
    DataFrame com todas as colunas do arquivo: códigos como texto e
    ano, mês, quantidade, peso e valor FOB (US$) como inteiros.

    Erros
    -----
    FileNotFoundError se o arquivo não existir.
    FormatoInvalidoError se faltar alguma coluna obrigatória ou se uma
    coluna numérica tiver valor não numérico ou vazio.
    """
    caminho = Path(caminho)
    if not caminho.is_file():
        raise FileNotFoundError(f"Arquivo não encontrado: {caminho}")

    # dtype=str: tudo entra como texto; convertemos só o que sabemos ser número.
    # keep_default_na=False: não transformar silenciosamente textos como "NA"
    # em valores ausentes (ex.: a sigla de um país ou UF).
    df = pd.read_csv(caminho, sep=";", dtype=str, encoding=encoding, keep_default_na=False)

    faltando = [c for c in COLUNAS_OBRIGATORIAS if c not in df.columns]
    if faltando:
        raise FormatoInvalidoError(
            f"{caminho.name}: colunas ausentes {faltando}. "
            f"Colunas encontradas: {list(df.columns)}. "
            "Verifique o separador (';') e se o arquivo é da base bruta por NCM."
        )

    for coluna in COLUNAS_INTEIRAS:
        convertida = pd.to_numeric(df[coluna].str.strip(), errors="coerce")
        invalidas = convertida.isna()
        if invalidas.any():
            exemplos = df.loc[invalidas, coluna].head(3).tolist()
            raise FormatoInvalidoError(
                f"{caminho.name}: coluna {coluna} tem {int(invalidas.sum())} "
                f"valor(es) não numérico(s) ou vazio(s), ex.: {exemplos}"
            )
        df[coluna] = convertida.astype("int64")

    return df


def resumir(df: pd.DataFrame) -> dict:
    """Resumo descritivo de um arquivo lido, para conferência rápida.

    Não calcula indicadores: só informa o que o arquivo contém.
    """
    return {
        "linhas": len(df),
        "anos": sorted(df["CO_ANO"].unique().tolist()),
        "meses": sorted(df["CO_MES"].unique().tolist()),
        "ufs": sorted(df["SG_UF_NCM"].unique().tolist()),
        "vl_fob_total_usd": int(df["VL_FOB"].sum()),
    }
