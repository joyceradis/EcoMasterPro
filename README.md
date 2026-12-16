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
| Experimento de interface alternativo | [`index2.html`](index2.html) · [`script-2.js`](script-2.js) · [`styles-v2.css`](styles-v2.css) |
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
