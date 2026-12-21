# EcoMaster Pro

**Estudo de ecocardiografia** · Demonstração educacional

[Abrir demonstração](https://joyceradis.github.io/EcoMasterPro/) · [Interface alternativa](index2.html) · [Portfólio](https://github.com/joyceradis)

O EcoMaster Pro organiza referências e cálculos por população e contexto. A proposta é facilitar a consulta aos materiais de ecocardiografia adulta, pediátrica, neonatal e fetal e tornar visíveis os limites de interpretação de cada medida.

O projeto explora duas interfaces de estudo. Não oferece assinatura ou atendimento médico. Os exemplos não foram validados para uso assistencial.

> Educational prototype for exploring echocardiography references across different patient populations.

## Encontrar a implementação

| Necessidade | Onde consultar |
|---|---|
| Primeira interface e regras frontend | [`index.html`](index.html) · [`script.js`](script.js) · [`styles.css`](styles.css) |
| Interface alternativa | [`index2.html`](index2.html) · compartilha [`script.js`](script.js) e [`styles.css`](styles.css) |
| EIM carotídea nas duas interfaces | [`eim.js`](eim.js) · [`eim-panel.js`](eim-panel.js) · [testes](tests/eim.test.js) |
| Escopo e desenvolvimento do produto | [Objetivo](#objetivo) · [Direção do produto](#direção-do-produto) |

### Diagrama de orientação · Produto educacional de ecocardiografia

```mermaid
flowchart LR
  R["REFERÊNCIAS ECOCARDIOGRÁFICAS"] --> C["REGRAS · CÁLCULOS"]
  C --> I["INTERFACES DE ESTUDO E CONSULTA"]
  I -. "visão futura; não implementada" .-> S["POSSÍVEL ASSINATURA"]
  classDef source fill:#eff5f2,stroke:#88ab94,color:#263d33;
  classDef outcome fill:#f4f0fa,stroke:#aa98c5,color:#3e3556;
  class R source;
  class I outcome;
```

**Leitura:** setas contínuas representam o fluxo conceitual dentro do produto; setas pontilhadas indicam relação entre sistemas ou possibilidade futura, **não integração implementada**.

## O que este repositório demonstra

| Competência | Evidência no projeto |
| --- | --- |
| Modelagem de conhecimento médico | referências organizadas por domínio, população, contexto e armadilhas interpretativas |
| Estruturação de conteúdo clínico | módulos para adulto, pediatria, neonatal e fetal representados como dados consumidos pela interface |
| Lógica frontend | JavaScript para filtros, navegação, cálculos e apresentação contextual |
| Clinical UX | desenho voltado a consulta rápida sem converter número isolado em conclusão diagnóstica |
| Product thinking | transformação de conhecimento disperso em ferramenta interativa com regras explícitas de uso |

O EcoMaster Pro é uma aplicação web educacional criada para organizar parâmetros ecocardiográficos, cálculos derivados e etapas de interpretação em uma interface de consulta rápida. O projeto nasce da interseção entre medicina, educação e design de ferramentas clínicas.

## Objetivo

Ecocardiografia exige integrar medidas, indexações, contexto hemodinâmico e critérios que não devem ser interpretados isoladamente. O EcoMaster organiza esse processo em um fluxo visual que reduz a necessidade de alternar entre múltiplas tabelas e referências.

```text
PACIENTE + CONTEXTO
        ↓
MEDIDAS ECOCARDIOGRÁFICAS
        ↓
CÁLCULOS / INDEXAÇÕES
        ↓
FAIXAS DE REFERÊNCIA
        ↓
INTERPRETAÇÃO CONTEXTUAL
```

## Capacidades atuais

- referência rápida de medidas e valores;
- cálculos derivados e indexados;
- avaliação de massa e geometria ventricular;
- apoio à leitura de função sistólica e diastólica;
- parâmetros de ventrículo direito e estimativas hemodinâmicas;
- organização de conteúdo para ecocardiografia adulta, pediátrica, neonatal e fetal;
- interface responsiva para consulta durante estudo ou revisão.

## Carótidas · EIM

[Abrir o simulador](https://joyceradis.github.io/EcoMasterPro/#eim) · [Interface alternativa](https://joyceradis.github.io/EcoMasterPro/index2.html#eim)

No modo adulto, confirme a idade e o sexo compartilhados com a ficha. Selecione a unidade das medidas e informe a EIM média de cada carótida comum em segmento sem placa. A ordem dos lados é indiferente. A unidade selecionada se aplica aos dois números digitados.

O módulo calcula a média bilateral em mm, mostra a média e o desvio padrão (DP) da população de referência e estima Z e percentil pela distribuição normal. O DP apresentado é entre indivíduos de mesma idade e sexo na referência, distinto da dispersão das medidas ao longo de um segmento. O cálculo roda no navegador. O módulo não armazena os valores, não analisa imagens e não acrescenta resultados ao laudo.

| Referência | Método | Faixas implementadas |
|---|---|---|
| [Diaz et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5832113/) · equações 1 e 2 de A-CIMT, tabelas 5 e 6 | Argentina, detecção semiautomática na parede distante em fim de diástole | 18–75 anos no sexo feminino, 18–80 no masculino |
| [Engelen et al., 2013](https://doi.org/10.1093/eurheartj/ehs380) · equações 1 a 4, tabela 3 | Multicêntrico, echo-tracking, valores convertidos de µm para mm | 18–85 anos em ambos os sexos |

Os limites de entrada de 0,10 mm até menos de 1,50 mm por lado são uma proteção do simulador contra enganos de unidade e uso de medidas focais. Não definem normalidade ou placa. O resultado depende do protocolo, da amostra e do método. Uma distância pontual serve apenas para simulação. A [diretriz brasileira de 2025, seção 4.5](https://pmc.ncbi.nlm.nih.gov/articles/PMC12674852/) discute os limites da EIM na estratificação de risco.

Execute `node --test tests/eim.test.js` com Node.js 18 ou mais recente para verificar as equações e os casos de borda.

## Princípios

**Cálculo não é diagnóstico.** O resultado numérico é uma camada do raciocínio, não sua conclusão.

**Valor de referência não é contexto clínico.** Ritmo, idade, superfície corporal, valvopatias, qualidade da janela e condições hemodinâmicas podem alterar a interpretação.

**Dados ausentes permanecem ausentes.** A interface não deve converter campo não preenchido em normalidade presumida.

**Ferramenta educacional, não laudo autônomo.** O produto organiza informação e raciocínio; não substitui aquisição adequada de imagens, interpretação médica ou diretrizes vigentes.

## Tecnologia

Projeto client-side, sem backend obrigatório:

- HTML5;
- CSS3;
- JavaScript;
- execução direta em navegador;
- arquitetura adequada para publicação estática.

## Estrutura principal

```text
EcoMasterPro/
├── index.html
├── index2.html
├── eim.js
├── eim-panel.js
├── tests/eim.test.js
├── script.js
├── script-2.js
├── styles.css
├── styles-v2.css
├── README.md
└── LICENSE
```

A existência de versões paralelas preserva experimentação de interface sem apagar a evolução anterior do projeto.

## Execução local

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Direção do produto

O roadmap conceitual inclui maior rastreabilidade das referências, versionamento de critérios, expansão das calculadoras, organização por cenário clínico e testes automatizados para fórmulas e regras interpretativas.

## Autoria

Projeto idealizado e desenvolvido por **Dra. Joyce Radis**, médica, como ferramenta de estudo e exploração de interfaces clínicas orientadas por evidência.

## Licença

Consulte o arquivo [LICENSE](LICENSE).
