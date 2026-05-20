# 🧠 Laboratório de Escrita Acadêmica Inteligente (LabEscritaIA)

[![PWA](https://img.shields.io/badge/PWA-Installable-blue)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

**Laboratório formativo contínuo para pesquisadores e estudantes.**  
Analise seu texto, detecte fragilidades acadêmicas, aprenda com 7 trilhas adaptativas e evolua como escritor científico – tudo offline-first e instalável como app.

## 🎯 Objetivo

O foco não é apenas "corrigir" o texto. É **formar o escritor acadêmico**. O sistema aprende com seus textos, identifica padrões de fragilidade (falta de problema de pesquisa, excesso de citação, artificialidade, etc.) e oferece microaulas, exemplos e exercícios personalizados.

## ✨ Funcionalidades principais

- 📊 **Análise heurística** – Perplexidade, burstiness, repetição, uniformidade, probabilidade lexical.
- 🟢🟡🔴 **Grifos inteligentes** – Marca trechos que precisam de atenção (verde/amarelo/vermelho).
- 🧭 **7 trilhas adaptativas** – Pensamento Científico, Organização Argumentativa, Voz Autoral, Integração Teoria ↔ Objeto, Clareza e Naturalidade, Escrita Científica Profissional, Revisão Avançada.
- 📈 **Índice de Maturidade Acadêmica** – Evolução do perfil do usuário (Aprendiz → Doutor).
- ✍️ **Reescrita assistida** – Motor local offline que reduz previsibilidade, aumenta variação sintática e diversifica léxico. Opcionalmente, com integração à IA Groq (gratuita).
- 📜 **Histórico completo** – Exclusão individual ou de todo o histórico.
- 📲 **PWA instalável** – Funciona offline, com cache automático e IndexedDB para dados.

## 🖥️ Tecnologias

- HTML5, CSS3 (Glassmorphism, Dark mode, design responsivo)
- JavaScript puro (ES6+) – sem frameworks pesados
- IndexedDB (armazenamento local de perfil e análises)
- Service Worker (offline-first)
- Heurísticas de NLP (simuladas localmente)
- Groq API (opcional, para reescrita com IA gratuita)

## 🚀 Como usar

### 🔧 Instalação local

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/LabEscritaIA.git