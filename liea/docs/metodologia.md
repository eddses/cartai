# Metodologia

Documento vivo: cada decisão metodológica é registrada aqui com a data.

## Unidade monetária
- `VL_FOB` está em **dólares americanos (US$), valor FOB, em termos nominais**.
- Nenhuma conversão para reais ou correção pela inflação é feita até que
  seja explicitamente decidida e documentada aqui.

## UF da operação (`SG_UF_NCM`) — ponto crítico para o Amazonas
- A atribuição de uma operação a uma UF segue regras do Comex Stat que são
  **diferentes para exportação e importação** (em linhas gerais: UF produtora
  da mercadoria na exportação e UF do importador na importação).
  **Isso precisa ser confirmado na nota metodológica oficial antes de
  qualquer conclusão.**
- Para o Amazonas isso importa muito: a Zona Franca de Manaus importa
  insumos em grande volume, e eles não necessariamente passam por portos ou
  aeroportos do estado. "Importação do AM" (UF do importador) ≠ "importação
  despachada no AM" (URF).

## Dados brutos
- Arquivos baixados são gravados em `data/raw/` **sem nenhuma alteração**.
- Cada arquivo é registrado em `data/raw/REGISTRO.md` (origem, data, hash).
- Correções e filtros acontecem só em código (`src/liea/processamento/`),
  gerando novos arquivos em `data/processed/`.

## Dados revisados
- O Comex Stat revisa meses recentes. A data de extração registrada permite
  saber qual versão foi usada em cada análise.

## Registro de decisões
| Data | Decisão |
|---|---|
| 2026-12-08 | Códigos (NCM, país, URF, via, unidade) são tratados como texto, para preservar zeros à esquerda. |
| 2026-12-08 | Valores em US$ FOB nominais; sem deflação nem conversão cambial por enquanto. |
