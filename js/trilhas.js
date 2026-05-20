// /js/trilhas.js
window.TrilhasData = {
    trilhas: [
        {
            id: 'pensamento_cientifico',
            nome: 'Pensamento Científico',
            icone: '🔬',
            cor: '#3b82f6',
            problema: 'O aluno escreve muito… mas não tem problema de pesquisa claro.',
            ensina: [
                'formular pergunta científica',
                'delimitar tema',
                'evitar generalizações',
                'transformar opinião em investigação'
            ],
            diagnosticos: [
                { tipo: 'ausencia_problema', padrao: /(este artigo|neste trabalho|pesquisa|objetivo|analisar|discutir)(?!.*\?)/i, peso: 0.8 },
                { tipo: 'frases_vagas', padrao: /\b(muitos|alguns|diversos|bastante|pouco)\s+(autores|estudos|pesquisas)\b/i, peso: 0.5 },
                { tipo: 'generalizacao', padrao: /\b(todos|sempre|nunca|ninguém|absolutamente)\b/i, peso: 0.6 }
            ],
            microaula: `Uma pesquisa científica começa com uma pergunta, não com uma afirmação. 
            Em vez de "Este artigo analisa a evasão escolar", pergunte: "Quais fatores institucionais mais contribuem para a evasão no primeiro ano do ensino médio?". 
            A pergunta delimita o escopo, orienta a coleta de dados e guia a análise.`,
            exemplo: `❌ Tema vago: "Violência nas escolas".
✅ Problema de pesquisa: "Como a falta de mediação de conflitos impacta a percepção de segurança dos alunos em escolas públicas periféricas?"`,
            exercicio: `1. Reescreva o parágrafo introdutório do seu texto transformando o tema geral em uma pergunta de pesquisa clara.
2. Identifique no seu texto duas frases que contenham generalizações (todos, sempre, nunca) e reformule-as com qualificadores (muitos, frequentemente, em certos contextos).`,
            aplicarNoTexto: (texto) => {
                // Detecta se o texto já contém uma pergunta explícita
                const temPergunta = /\?/.test(texto);
                const temProblema = /\b(problema|pergunta|questão|hipótese|objetivo)\b/i.test(texto);
                return !temPergunta || !temProblema;
            }
        },
        {
            id: 'organizacao_argumentativa',
            nome: 'Organização Argumentativa',
            icone: '📐',
            cor: '#8b5cf6',
            problema: 'Parágrafos que não avançam logicamente.',
            ensina: [ 'progressão textual', 'hierarquia de ideias', 'encadeamento lógico', 'coerência interna' ],
            diagnosticos: [
                { tipo: 'repeticao_ideias', padrao: /(como dito anteriormente|conforme já mencionado|retomando|novamente)/i, peso: 0.7 },
                { tipo: 'falta_conectivos', padrao: /^[A-Z][^.!?]*[.!?]\s+[A-Z][^.!?]*[.!?]/, peso: 0.4 },
                { tipo: 'progressao_zero', padrao: /(por exemplo|além disso|também)\s+(por exemplo|além disso|também)/i, peso: 0.6 }
            ],
            microaula: `Cada parágrafo deve ser uma unidade de pensamento que avança a tese. 
            Use conectivos para mostrar relações (causa, consequência, contraste, adição). 
            Estruture: ideia principal → evidência → análise → ponte para o próximo.`,
            exemplo: `❌ Parágrafos justapostos: "A evasão é alta. Os alunos faltam. A escola não tem acolhimento." 
✅ Parágrafos encadeados: "A evasão atinge 20% no primeiro ano. Esse fenômeno está associado à falta de acolhimento (Silva, 2020). Portanto, políticas de tutoria podem reduzir o problema."`,
            exercicio: `Numere seus parágrafos. Ao lado de cada um, escreva a função que ele exerce na argumentação (introduz problema, fornece evidência, apresenta contra-argumento, conclui). 
            Depois, insira conectivos onde a relação estiver implícita.`,
            aplicarNoTexto: (texto) => {
                const paragrafos = texto.split(/\n\s*\n/);
                if (paragrafos.length < 3) return true;
                // Verifica se há conectivos variados
                const conectivosEncontrados = NLP.conectivos.filter(c => texto.includes(c));
                return conectivosEncontrados.length < 3;
            }
        },
        {
            id: 'voz_autoral',
            nome: 'Voz Acadêmica Autoral',
            icone: '🎙️',
            cor: '#10b981',
            problema: 'Copiam autores; escondem a própria voz.',
            ensina: [ 'posicionamento autoral', 'quando citar', 'quando analisar', 'argumentar sem soar opinativo' ],
            diagnosticos: [
                { tipo: 'excesso_citacao', padrao: /\([A-Z][a-z]+,\s*\d{4}\)/g, peso: 0.8, limite: 3 },
                { tipo: 'falta_analise', padrao: /(segundo|conforme|de acordo com)\s+[A-Z][a-z]+.*?(\.\s*[A-Z])/, peso: 0.7 },
                { tipo: 'voz_passiva_excessiva', padrao: /\b(foi|foram|será|serão)\s+[^\s]{3,}\b/g, peso: 0.5 }
            ],
            microaula: `Sua voz acadêmica é o fio condutor. Cite autores para apoiar sua análise, não para substituí-la. 
            Após uma citação, faça um comentário crítico: "Essa perspectiva é relevante porque... No entanto, ela não considera...". 
            Use verbos como "argumento que", "sugiro que", "proponho".`,
            exemplo: `❌ Apenas citação: "Silva (2019) afirma que a evasão é multifatorial." 
✅ Com voz autoral: "Silva (2019) destaca a natureza multifatorial da evasão. Concordo com essa visão, mas acrescento que fatores institucionais como falta de tutoria têm papel central, pouco explorado pelo autor."`,
            exercicio: `Escolha uma citação do seu texto. Escreva um parágrafo de 3-4 linhas começando com "Concordo/discordo porque…" e finalizando com "Isso sugere que…".`,
            aplicarNoTexto: (texto) => {
                const citacoes = (texto.match(/\([A-Z][a-z]+,\s*\d{4}\)/g) || []).length;
                const temAutoral = /\b(argumento que|sugiro que|acredito que|na minha análise|proponho|concluo)\b/i.test(texto);
                return citacoes > 2 && !temAutoral;
            }
        },
        {
            id: 'integracao_teorica',
            nome: 'Integração Teoria ↔ Objeto',
            icone: '⚙️',
            cor: '#f59e0b',
            problema: 'A revisão teórica não conversa com a pesquisa.',
            ensina: [ 'conexão teoria–dados', 'escolha correta de autores', 'uso funcional da referência' ],
            diagnosticos: [
                { tipo: 'teoria_descolada', padrao: /(teoria|conceito|autor)[^.!?]{20,}\.\s+(neste estudo|na pesquisa|os dados)/i, peso: 0.7, negativo: true },
                { tipo: 'aplicacao_fraca', padrao: /(segundo|conforme)\s+[A-Z][a-z]+.*?\.\s*[A-Z]/i, peso: 0.6 }
            ],
            microaula: `Uma boa revisão teórica não é um capítulo isolado. Cada conceito deve ser uma ferramenta para analisar seu objeto. 
            Após explicar um autor, pergunte: "Como essa ideia me ajuda a entender meu caso específico?"`,
            exemplo: `❌ Teoria separada: "Vygotsky (1934) defende que a aprendizagem ocorre na zona de desenvolvimento proximal." 
✅ Teoria aplicada: "Vygotsky (1934) argumenta que a aprendizagem ocorre na zona de desenvolvimento proximal. Em nossa pesquisa, a interação com tutores funciona como suporte dentro dessa zona, especialmente para alunos com baixo desempenho inicial."`,
            exercicio: `Liste dois conceitos teóricos que você usou. Para cada um, escreva uma frase que comece com "Isso se manifesta no meu objeto de pesquisa como…"`,
            aplicarNoTexto: (texto) => {
                const temTeoria = /(teoria|conceito|autor|segundo|conforme)/i.test(texto);
                const temObjeto = /(este estudo|nossa pesquisa|os dados|o caso|o fenômeno|os participantes)/i.test(texto);
                return temTeoria && !temObjeto;
            }
        },
        {
            id: 'naturalidade_academica',
            nome: 'Clareza e Naturalidade Acadêmica',
            icone: '🌿',
            cor: '#ec489a',
            problema: 'Textos artificiais, rígidos, previsíveis (detectados como IA).',
            ensina: [ 'variação sintática', 'ritmo textual', 'alternância de frases', 'fluidez humana' ],
            diagnosticos: [
                { tipo: 'perplexidade_alta', metricas: (m) => m.perplexidade > 0.7, peso: 0.8 },
                { tipo: 'burstiness_baixa', metricas: (m) => m.burstiness < 0.4, peso: 0.7 },
                { tipo: 'repeticao_conectivos', metricas: (m) => m.repeticao > 0.65, peso: 0.6 }
            ],
            microaula: `Textos humanos têm ritmo: alternam frases curtas e longas, evitam repetição excessiva de conectivos e usam sinônimos. 
            Para soar mais natural, leia em voz alta. Se parece um robô, mude.`,
            exemplo: `❌ Artificial: "Primeiramente, destacamos que a evasão é alta. Além disso, observamos que a falta de acolhimento contribui. Portanto, sugerimos políticas de tutoria." 
✅ Natural: "A evasão atinge 20% no primeiro ano. Esse número assusta. Por que acontece? A falta de acolhimento é um fator-chave. Políticas de tutoria podem ser a resposta."`,
            exercicio: `Pegue um parágrafo do seu texto. Reescreva-o de três maneiras: (1) usando frases mais curtas; (2) usando inversões (objeto → verbo → sujeito); (3) substituindo conectivos repetidos.`,
            aplicarNoTexto: (texto, metricas) => {
                return metricas.perplexidade > 0.6 || metricas.burstiness < 0.45;
            }
        },
        {
            id: 'escrita_profissional',
            nome: 'Escrita Científica Profissional',
            icone: '📘',
            cor: '#06b6d4',
            problema: 'Estrutura fraca do trabalho acadêmico.',
            ensina: [ 'introdução forte', 'revisão crítica', 'metodologia clara', 'discussão analítica', 'conclusão científica' ],
            diagnosticos: [
                { tipo: 'introducao_vaga', padrao: /^([^.!?]{0,100}[.!?]){1,2}$/, peso: 0.6 },
                { tipo: 'falta_metodologia', padrao: /(método|metodologia|procedimento|coleta de dados)\s*\./i, peso: 0.7 },
                { tipo: 'conclusao_fraca', padrao: /(conclui-se|portanto|assim)\s*[^.!?]{10,50}\./i, peso: 0.5 }
            ],
            microaula: `Um artigo científico segue uma estrutura IMRaD (Introdução, Métodos, Resultados, Discussão) ou similar. 
            A introdução apresenta o problema e a hipótese. Os métodos explicam como você fez. Resultados mostram o que encontrou. Discussão interpreta os resultados à luz da teoria. Conclusão resume e aponta limites.`,
            exemplo: `❌ Estrutura confusa: dados e teoria misturados sem separação clara. 
            ✅ Estrutura explícita: seções claras (use subtítulos) e cada seção cumpre sua função.`,
            exercicio: `Identifique no seu texto quais seções estão presentes e quais estão faltando. Escreva um subtítulo para cada seção e uma frase-síntese do conteúdo que deveria estar ali.`,
            aplicarNoTexto: (texto) => {
                const temSecoes = /(introdução|metodologia|resultados|discussão|conclusão)/i.test(texto);
                return !temSecoes;
            }
        },
        {
            id: 'revisao_avancada',
            nome: 'Revisão Acadêmica Avançada',
            icone: '🔍',
            cor: '#a855f7',
            problema: 'Não sabem revisar o próprio texto.',
            ensina: [ 'coesão', 'redundância', 'precisão conceitual', 'economia linguística' ],
            diagnosticos: [
                { tipo: 'redundancia', padrao: /(\b\w+\b)(?=.*\b\1\b)/gi, peso: 0.7 },
                { tipo: 'precisao_baixa', padrao: /(coisa|algo|aspecto|fator)\s+(importante|relevante)/i, peso: 0.5 }
            ],
            microaula: `Revisar não é só corrigir erros. É melhorar a clareza, cortar repetições, fortalecer a lógica. 
            Leia seu texto como se fosse de outra pessoa. Pergunte: "Este parágrafo é necessário? Esta palavra é exata?"`,
            exemplo: `❌ Redundante: "O estudo realizado nesta pesquisa analisou e examinou os dados coletados pelos pesquisadores." 
            ✅ Revisado: "Este estudo analisou os dados coletados."`,
            exercicio: `Copie um parágrafo do seu texto. Subtraia 20% das palavras sem perder o sentido. Depois, identifique três termos vagos e substitua por outros mais precisos.`,
            aplicarNoTexto: (texto) => {
                const palavras = texto.split(/\s+/).length;
                const repeticaoAlta = (new Set(NLP.tokenize(texto)).size / palavras) < 0.3;
                return repeticaoAlta;
            }
        }
    ],
    // Mapeamento de heurísticas para competências (usado pelo motor de diagnóstico)
    mapeamentoDiagnostico: {
        'falta_problema': 'pensamento_cientifico',
        'repeticao_argumentativa': 'organizacao_argumentativa',
        'excesso_citacao': 'voz_autoral',
        'ausencia_voz_autoral': 'voz_autoral',
        'teoria_descolada': 'integracao_teorica',
        'artificialidade_textual': 'naturalidade_academica',
        'estrutura_fraca': 'escrita_profissional',
        'revisao_insuficiente': 'revisao_avancada'
    }
};