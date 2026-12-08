# LIEA — Laboratório de Inteligência Econômica do Amazonas

Análises econômicas do Amazonas feitas a partir de **dados públicos**, com
origem, data de extração e metodologia registradas.

**Primeiro produto (em construção):** evolução do comércio exterior do
Amazonas com dados do Comex Stat (MDIC/SECEX).

## Princípios
- Nenhum dado inventado. Gráficos da aplicação usam só dados reais e rastreáveis.
- Dados brutos são preservados como baixados (`data/raw/`, nunca editados).
- Toda transformação tem teste.
- Camadas separadas: coleta → processamento → análise → interface.
- Simples primeiro; cada etapa é validada antes da próxima.

## Estrutura
```
liea/
├── data/
│   ├── raw/            arquivos como vieram da fonte (fora do Git) + REGISTRO.md (no Git)
│   └── processed/      saídas geradas pelo código (fora do Git; recriáveis)
├── docs/
│   ├── fontes-de-dados.md   de onde vêm os dados e o layout dos arquivos
│   └── metodologia.md       definições, cuidados e decisões metodológicas
├── notebooks/          experimentação (Jupyter); importa funções de src/
├── src/liea/
│   ├── coleta/         baixar arquivos e registrar proveniência   (próxima etapa)
│   ├── processamento/  ler, validar e transformar                (leitura.py)
│   ├── analise/        indicadores sobre dados processados       (futuro)
│   └── interface/      aplicação Streamlit                       (futuro)
└── tests/              testes (pytest) + fixtures/ com dados FICTÍCIOS só para teste
```

## Tecnologias
| Ferramenta | Papel | Quando entra |
|---|---|---|
| Python 3.11+ | linguagem | já |
| pandas | leitura e transformação | já |
| pytest | testes das transformações | já |
| Jupyter | experimentação | já (notebook 01) |
| SQLite | armazenamento dos dados processados | etapa de processamento |
| Streamlit + Plotly | interface e gráficos | depois que a análise estiver validada |

## Como rodar
```bash
cd liea
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev,notebooks]"     # streamlit/plotly: ".[app]", só mais adiante
pytest                                 # roda os testes
jupyter lab notebooks/                 # abre o exercício 01
```

## Etapas
1. **Estrutura, documentação e leitura de CSV** ← etapa atual (aguardando validação)
2. Coleta: download de um arquivo real + registro automático de proveniência (hash, data, URL)
3. Processamento: filtro AM, tabelas auxiliares (NCM, países), gravação em SQLite
4. Análise: séries anuais/mensais de exportação, importação e saldo
5. Interface: Streamlit + Plotly
