# Welcome to your Lovable project

## 📅 Editorial Calendar app

This repo also contains a **Calendário Editorial** — a responsive, installable
PWA for managing social-media editorial calendars for multiple clients (one
calendar per client), with per-calendar client sharing.

- Admin: **`/app`** (login at **`/app/login`**)
- Client share view: **`/c/:token`** (isolated, read-only)
- Backed by **Supabase** (see `.env`); sign in with the admin user created in
  the Supabase dashboard. Without those env vars it falls back to a
  browser-local demo mode.

Documentação:

| Arquivo | Para quê |
|---|---|
| [`docs/O-QUE-FALTA-VOCE-FAZER.md`](docs/O-QUE-FALTA-VOCE-FAZER.md) | **Comece por aqui.** O passo a passo, em linguagem simples, do que depende só do titular: acordar o banco, rodar o SQL, subir o site, chave da IA. |
| [`docs/AVALIACAO-FINAL.md`](docs/AVALIACAO-FINAL.md) | O que existe, o que ficou de fora e por quê, e a varredura de botões e rolagem. |
| [`docs/PUBLICAR.md`](docs/PUBLICAR.md) | O passo a passo técnico de publicação, com os comandos. |
| [`docs/PLANO-CADASTRO-UNICO.md`](docs/PLANO-CADASTRO-UNICO.md) | Cadastro único e configuração separada: o que existe hoje, os campos a unificar, os duvidosos e o plano em 9 etapas. Aprovado em 24/12; as 9 etapas feitas. |
| [`docs/ROTEIRO-DE-CONFERENCIA.md`](docs/ROTEIRO-DE-CONFERENCIA.md) | **Comece por aqui.** As nove etapas conferidas numa volta de 10 minutos, com caixas para marcar. |
| [`docs/COMO-CONFERIR-ETAPA-1.md`](docs/COMO-CONFERIR-ETAPA-1.md) | Ficha do cliente completa: o que mudou, como conferir na tela, o que ainda não faz e o que foi testado. |
| [`docs/COMO-CONFERIR-ETAPA-2.md`](docs/COMO-CONFERIR-ETAPA-2.md) | Tela de conferência de conflitos: como ela decide o que é igual, o que trava o salvamento e como conferir na tela. |
| [`docs/COMO-CONFERIR-ETAPA-3.md`](docs/COMO-CONFERIR-ETAPA-3.md) | Preenchimento automático do contrato a partir da ficha, e por que o CRM mostra sem copiar. |
| [`docs/COMO-CONFERIR-ETAPAS-4-A-9.md`](docs/COMO-CONFERIR-ETAPAS-4-A-9.md) | Aviso de divergência, ficha da agência, funil configurável, configuração separada da visualização e campos personalizados. |
| [`docs/COMO-ESTA-A-SEGURANCA.md`](docs/COMO-ESTA-A-SEGURANCA.md) | O estado da segurança hoje, em linguagem simples: o que já protege, o que está desligado e o que segue aberto. |
| [`docs/BACKUP-E-RESTAURACAO.md`](docs/BACKUP-E-RESTAURACAO.md) | Como o backup diário funciona, o que depende de você, e o passo a passo testado da restauração. |
| [`docs/AVALIACAO-SEGURANCA-E-DESEMPENHO.md`](docs/AVALIACAO-SEGURANCA-E-DESEMPENHO.md) | Os 32 itens de segurança, criptografia e desempenho avaliados um a um contra o código, com medição em banco local carregado com 3 anos de dados. |
| [`scripts/teste-de-volume/LEIA-ME.md`](scripts/teste-de-volume/LEIA-ME.md) | Como repetir a medição de volume quando a base real crescer. |
| [`docs/decisoes-tomadas.md`](docs/decisoes-tomadas.md) | As 31 decisões de escopo já respondidas. |
| [`docs/EDITORIAL_CALENDAR.md`](docs/EDITORIAL_CALENDAR.md) | Documentação completa do app. |
| [`supabase/functions/README.md`](supabase/functions/README.md) | As três funções de servidor: e-mail do código, webhooks e assistente de IA. |

Source lives under `src/calendar-app/`. The landing page (`/`) is unchanged.

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
