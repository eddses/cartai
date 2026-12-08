"""Testes da leitura de arquivos brutos do Comex Stat.

Usam os arquivos FICTÍCIOS de tests/fixtures/ (ver LEIA-ME.md lá).
"""

from pathlib import Path

import pytest

from liea.processamento.leitura import (
    COLUNAS_OBRIGATORIAS,
    FormatoInvalidoError,
    ler_csv_comexstat,
    resumir,
)

FIXTURES = Path(__file__).parent / "fixtures"


def test_le_todas_as_linhas_e_colunas():
    df = ler_csv_comexstat(FIXTURES / "exp_ficticio.csv")
    assert len(df) == 3
    assert list(df.columns) == COLUNAS_OBRIGATORIAS


def test_codigos_preservam_zeros_a_esquerda():
    df = ler_csv_comexstat(FIXTURES / "exp_ficticio.csv")
    assert df["CO_NCM"].iloc[0] == "02011000"
    assert df["CO_PAIS"].iloc[0] == "063"
    assert df["CO_URF"].iloc[0] == "0817600"


def test_colunas_numericas_viram_inteiros():
    df = ler_csv_comexstat(FIXTURES / "exp_ficticio.csv")
    for coluna in ["CO_ANO", "CO_MES", "QT_ESTAT", "KG_LIQUIDO", "VL_FOB"]:
        assert str(df[coluna].dtype) == "int64", coluna
    assert df["CO_MES"].tolist() == [1, 2, 2]
    assert df["VL_FOB"].sum() == 4500


def test_bom_no_inicio_nao_corrompe_nome_da_primeira_coluna():
    df = ler_csv_comexstat(FIXTURES / "exp_ficticio_bom.csv")
    assert "CO_ANO" in df.columns


def test_separador_errado_gera_erro_claro():
    with pytest.raises(FormatoInvalidoError, match="colunas ausentes"):
        ler_csv_comexstat(FIXTURES / "separador_virgula.csv")


def test_valor_vazio_em_coluna_numerica_gera_erro():
    with pytest.raises(FormatoInvalidoError, match="VL_FOB"):
        ler_csv_comexstat(FIXTURES / "vl_fob_vazio.csv")


def test_arquivo_inexistente():
    with pytest.raises(FileNotFoundError):
        ler_csv_comexstat(FIXTURES / "nao_existe.csv")


def test_leitura_nao_altera_arquivo_bruto():
    caminho = FIXTURES / "exp_ficticio.csv"
    antes = caminho.read_bytes()
    ler_csv_comexstat(caminho)
    assert caminho.read_bytes() == antes


def test_resumir():
    df = ler_csv_comexstat(FIXTURES / "exp_ficticio.csv")
    assert resumir(df) == {
        "linhas": 3,
        "anos": [2099],
        "meses": [1, 2],
        "ufs": ["AM", "SP"],
        "vl_fob_total_usd": 4500,
    }
