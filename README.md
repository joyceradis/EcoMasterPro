# EcoMaster Pro

**Estúdio de laudos de ecocardiografia** · Demonstração educacional

[Apresentação](https://joyceradis.github.io/EcoMasterPro/) · [Simular um exame](https://joyceradis.github.io/EcoMasterPro/#demo) · [Modo guiado](https://joyceradis.github.io/EcoMasterPro/#guia) · [Referências](referencia.html) · [Calculadoras](referencia.html#calculadoras)

A equipe transcreve o ditado na ordem das medidas. O médico confere os achados, seleciona as imagens, escreve a síntese e revisa a versão A4 com a identidade da clínica. Os lembretes do Guia ficam fora do PDF. Na revisão da estenose aórtica, o médico pode incluir uma observação ao clínico por exame.

## Experimentar em três minutos

1. Abra a simulação com dados fictícios e personalize a cor e o cabeçalho em **Minha clínica**.
2. Em **Medidas**, avance com Enter. Use vírgula ou ponto. Refaça o volume do AE e confira se a unidade é mL ou mL/m². O valor informado como indexado não é dividido pela superfície corporal novamente.
3. Ative **Guia** para ver lembretes de aquisição. Compare o e′ médio por faixa etária em ritmo sinusal. Teste a troca de ritmo e observe a indicação de protocolo específico. Na seção de carótidas, compare o anexo com e sem confirmação da técnica.
4. Registre os achados ditados, escolha as ilustrações ou imagens de teste e ajuste as legendas e a ordem. Em **Revisão**, compare a descrição com as medidas e escreva a síntese. O PDF usa as mesmas páginas da prévia. A impressão preserva os vetores e o download usa imagens em alta resolução.

## Estenose aórtica nativa

Abra [o caso fictício](index.html#aortica) ou escolha **Revisar caso de estenose aórtica** na apresentação. A síntese do exemplo já está preenchida. Se mudar o cenário, revise também a síntese.

1. Em **Medidas → Valva aórtica**, registre a velocidade máxima e o gradiente médio obtido pelo traçado do Doppler contínuo em toda a ejeção. A velocidade de pico sozinha não fornece o gradiente médio.
2. Informe a área e, se disponível, o volume sistólico indexado. Para conferir a área, ative a equação de continuidade. O cálculo usa o diâmetro da via de saída do VE em mm e as duas integrais velocidade-tempo em cm. O volume sistólico em mL é π × (diâmetro / 20)² × VTI da via de saída. Divida pelo VTI aórtico para obter a área em cm² ou pela superfície corporal para obter o volume sistólico indexado. A tabela identifica a origem dos valores. Desativar o cálculo recupera as medidas manuais.
3. Em **Revisão → Estenose aórtica nativa**, escolha o cenário informado pelo médico. O sistema não deduz sintomas do texto livre. O caso moderado com sintomas permite revisar o rascunho após conferir os dados de um adulto, velocidade, gradiente, área e condições de fluxo. Marque **Incluir esta observação** para vê-la após a síntese. O texto é independente da descrição manual.
4. Teste uma área de 0,9 cm² com gradiente de 31 mmHg. O alerta pede a revisão de possível estenose importante de baixo gradiente. Ele fica fora do laudo. Mudar as medidas aórticas ou o contexto clínico desmarca a conferência e a inclusão. Uma ficha nova começa sem essas opções.

### Como interpretar os avisos

- A [Diretriz Brasileira de Valvopatias de 2026](https://doi.org/10.36660/abc.20260796) discute erros de medida e baixo gradiente no quadro 22 e na seção 6.1. Para conferir o cenário informado, o simulador usa a área de 1,1 a 1,5 cm² e o gradiente médio de 25 a 39 mmHg do quadro 28. A velocidade de 3,0 a menos de 4,0 m/s segue a [EACVI/ASE 2017, tabela 3 e figura 8](https://www.asecho.org/wp-content/uploads/2017/04/2017ValveStenosisGuideline.pdf). Há diferenças entre os documentos, inclusive no limite inferior do gradiente. Um alerta pede revisão integrada, sem atribuir grau.
- Na seção 6.6, página 44, a SBC admite considerar TAVI para alívio sintomático em casos selecionados com disfunção ventricular e classe funcional III ou IV persistente apesar do tratamento otimizado. A frase sobre discussão pelo Heart Team exige confirmação explícita desse cenário pelo médico, separada da observação geral.
- **Limite do exemplo educacional.** Para oferecer a frase adicional, o simulador restringe o exemplo a medidas nas faixas acima, volume sistólico indexado documentado acima de 35 mL/m² e FEVE abaixo de 50% com método registrado. São escolhas conservadoras de interface. A presença ou ausência da frase não estabelece indicação nem contraindicação de TAVI.
- O [PROGRESS](https://doi.org/10.1056/NEJMoa2607326), publicado em novembro de 2026, avaliou uma população selecionada com pelo menos uma característica de risco. Houve redução do desfecho combinado de morte ou evento de insuficiência cardíaca em dois anos, sem redução demonstrada da mortalidade isolada. Os resultados ficam na área educativa.

## Escopo da demonstração

Apenas ETT adulto e anexo opcional de EIM. Dados fictícios, sem identificadores e sem imagens clínicas reais. Os gráficos cardíacos usam intervalos por técnica e sexo quando aplicáveis. O comparativo só liga dois valores existentes de exames declarados comparáveis. Os traçados da galeria de exemplo são ilustrações programáticas. As regras não classificam automaticamente doenças. Os modelos de texto e as sugestões não foram validados para assistência.

A ficha existe em memória nesta aba. A passagem da secretaria para a revisão é feita no mesmo dispositivo. Não há autenticação, segregação de perfis, base de pacientes, assinatura, reconhecimento de fala, conexão com equipamento ou leitura DICOM. O carregamento de imagens não remove identificadores visíveis. Arquivos de demonstração baixados permanecem sob controle do usuário.

## Base técnica

- [ASE 2025, padronização de laudos](https://www.asecho.org/wp-content/uploads/2025/09/PIIS0894731725002925.pdf) para síntese inicial, identificação, qualidade, medidas e comparação.
- [ASE/EACVI 2015](https://www.asecho.org/wp-content/uploads/2016/02/2015_ChamberQuantificationREV.pdf) para FEVE biplanar, volume atrial, massa e espessura relativa. SC de Mosteller com kg e cm. Medidas lineares do VE em mm convertidas para cm na fórmula de massa.
- [ASE 2019, aquisição](https://www.asecho.org/wp-content/uploads/2019/01/2019_Comprehensive-TTE.pdf), [diástole ASE 2025, tabela 6](https://www.asecho.org/wp-content/uploads/2025/07/Left-Ventricular-Diastolic-Function.pdf) e [coração direito ASE 2025](https://www.asecho.org/wp-content/uploads/2026/08/ASE-Right-Heart-Guidelines-May-2025.pdf) para lembretes de planos, idade e Doppler. Os cortes etários de e′ médio são opcionais e não atribuem grau de disfunção.
- [Regurgitações nativas](https://www.asecho.org/wp-content/uploads/2017/04/2017VavularRegurgitationGuideline.pdf) e [estenose aórtica](https://www.asecho.org/wp-content/uploads/2017/04/2017ValveStenosisGuideline.pdf) para orientar a revisão multiparamétrica.
- A ordem de digitação e os limites de entrada são escolhas de interface. Nenhuma sequência é um protocolo universal. A conferência é uma etapa de simulação, sem certificação de completude ou validade clínica.

## Encontrar a implementação

| Necessidade | Onde consultar |
|---|---|
| Estúdio de laudos | [`index.html`](index.html) · [`clinic.css`](clinic.css) · [`clinic.js`](clinic.js) |
| Fórmulas, roteiro e composição A4 | [`echo-core.js`](echo-core.js) · [`echo-paper.js`](echo-paper.js) · [testes](tests/clinic.test.js) |
| Conferência aórtica e observação opcional | [Caso fictício](index.html#aortica) · [testes](tests/aortic.test.js) |
| Biblioteca de referência original | [`referencia.html`](referencia.html) · [`script.js`](script.js) · [`styles.css`](styles.css) |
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
├── clinic.js
├── clinic.css
├── echo-core.js
├── echo-paper.js
├── tests/clinic.test.js
├── tests/aortic.test.js
├── referencia.html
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

Depois acesse `http://localhost:8000`. Para executar todos os testes, use `node --test tests/*.test.js`.

## Direção do produto

O roadmap conceitual inclui maior rastreabilidade das referências, versionamento de critérios, expansão das calculadoras, organização por cenário clínico e testes automatizados para fórmulas e regras interpretativas.

## Autoria

Projeto idealizado e desenvolvido por **Dra. Joyce Radis**, médica, como ferramenta de estudo e exploração de interfaces clínicas orientadas por evidência.

## Licença

Consulte o arquivo [LICENSE](LICENSE).
