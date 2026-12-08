# Fontes de dados

## Comex Stat — base bruta por NCM
- **Responsável:** MDIC / SECEX (Secretaria de Comércio Exterior).
- **Página de download:** https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/estatisticas/base-de-dados-bruta
- **Consulta interativa (para conferência manual):** https://comexstat.mdic.gov.br
- **Arquivos usados:** `EXP_AAAA.csv` (exportações) e `IMP_AAAA.csv` (importações), um por ano.
- **Separador:** `;`

### Colunas esperadas (validadas por `ler_csv_comexstat`)
| Coluna | Significado | Tipo no código |
|---|---|---|
| CO_ANO | ano | inteiro |
| CO_MES | mês | inteiro |
| CO_NCM | código NCM (8 dígitos) | texto |
| CO_UNID | unidade estatística | texto |
| CO_PAIS | país de destino (EXP) / origem (IMP) | texto |
| SG_UF_NCM | UF associada à operação (ver metodologia) | texto |
| CO_VIA | via de transporte | texto |
| CO_URF | unidade da Receita Federal de despacho | texto |
| QT_ESTAT | quantidade na unidade estatística | inteiro |
| KG_LIQUIDO | peso líquido (kg) | inteiro |
| VL_FOB | valor FOB em US$ | inteiro |

> **A confirmar com o primeiro arquivo real e com a documentação oficial:**
> nomes das colunas, encoding, uso de aspas e colunas extras na importação
> (ex.: frete e seguro). Esta tabela foi escrita antes de baixarmos um arquivo
> e deve ser corrigida no que divergir.

### Situação do acesso
No ambiente de desenvolvimento em nuvem usado na etapa 1, os servidores do
Comex Stat estavam **bloqueados pela política de rede**. Por isso o
exercício foi verificado só com arquivos fictícios de teste. O download será
tratado na etapa 2 (liberando o host ou baixando manualmente).
