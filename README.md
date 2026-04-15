# Secretária em Foco

Este é o sistema de gestão de pontuação para o programa de incentivo de secretárias médicas da Unimed Dracena.

## 🚨 Solução de Erros Comuns

Se aparecer o erro **"Failed to resolve import"**, verifique se suas pastas estão organizadas assim:

```text
📁 secemfoco (Pasta Principal)
├── 📄 App.tsx
├── 📄 index.html
├── 📄 index.tsx
├── 📄 package.json
├── 📄 vite.config.ts
├── 📄 types.ts
├── 📄 constants.ts
├── 📁 components
│   └── 📄 Layout.tsx
├── 📁 pages
│   ├── 📄 Dashboard.tsx
│   ├── 📄 Ranking.tsx
│   ├── 📄 SecretaryList.tsx
│   ├── 📄 SecretaryDetail.tsx
│   ├── 📄 Settings.tsx
│   └── 📄 AiReport.tsx
└── 📁 services
    ├── 📄 storage.ts
    └── 📄 geminiService.ts
```
*Se todos os arquivos estiverem misturados na pasta principal, o sistema não funcionará. Crie as pastas `components`, `pages` e `services` e mova os arquivos para dentro delas conforme a lista acima.*

---

## Como rodar no seu computador

### Pré-requisitos
Você precisa ter o **Node.js** instalado no seu computador.
- Baixe e instale a versão LTS aqui: [https://nodejs.org/](https://nodejs.org/)

### Passo a Passo

1. **Baixe e Extraia**: 
   - Se estiver em `.RAR` ou `.ZIP`, clique com o botão direito e escolha **Extrair**. Não rode direto do arquivo compactado.

2. **Execute o Script**:
   - Abra o terminal na pasta do projeto (ex: `cd Downloads/secemfoco`).
   - Rode `npm install` (apenas na primeira vez).
   - Rode `npm run dev`.

3. **Acesse**:
   - O terminal mostrará um link (geralmente `http://localhost:5173`).
   - Abra esse link no seu navegador.

### Funcionalidades
- **Dashboard**: Visão geral dos indicadores.
- **Ranking**: Classificação em tempo real.
- **Participantes**: Gestão de cadastro e pontuação individual.
- **Relatório IA**: Geração de insights com Inteligência Artificial.
- **Configurações**: Ajuste de regras, backup e restauração de dados.
