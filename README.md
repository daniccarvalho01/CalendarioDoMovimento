# Calendário do Movimento

PWA profissional com Supabase para gamificar exercícios físicos infantis e apoiar o acompanhamento do pediatra.

## Como usar

Abra `index.html` no navegador. Em celulares, use a opção do navegador para adicionar à tela inicial.

O app ja esta pre-configurado com a URL e a anon public key do projeto Supabase `solutiontech`.

Depois disso:

- Pediatra cria acesso como pediatra e informa o nome da clínica.
- Quem precisa usar as duas áreas cria acesso como "Sou ambos".
- O painel do pediatra mostra o código da clínica.
- Pais criam acesso como responsável usando o código da clínica.
- Pais veem apenas os próprios filhos.
- Pediatra vê apenas pacientes vinculados à sua clínica.
- O perfil "ambos" alterna entre Responsáveis e Pediatra no mesmo login.

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Abra o SQL Editor.
3. Rode o script `supabase-schema.sql`.
4. A Project URL e a anon public key ja estao configuradas em `app.js`.

## Funcionalidades

- Cadastro de uma ou mais crianças por família.
- Login com Supabase Auth.
- Dados em banco de dados em nuvem.
- Permissões por perfil: responsável e pediatra.
- Perfil combinado para pediatra que também quer usar a área de responsável.
- Vínculo dos pacientes por clínica.
- Dados do responsável e telefone.
- Peso, altura, cálculo de IMC e bonequinho personalizado por cor.
- Calendário mensal com marcação de exercício de 30 minutos.
- Impressão do calendário mensal da criança selecionada.
- Sequência de 6 dias para liberar prêmio definido pelos pais.
- Falha dentro da sequência marca penalidade de "sem telas" no dia seguinte.
- Painel do pediatra com lista de pacientes.
- Busca por criança, responsável ou telefone.
- Métricas consolidadas de adesão, prêmios e penalidades.
- Resumo individual com evolução mensal.
- Observações do pediatra por paciente.
- Relatório textual para consulta.
- Lembretes pelo navegador quando as notificações forem ativadas.
- Dados salvos no Supabase.

## Próximos passos sugeridos

- Notificações reais em segundo plano via app nativo.
- Relatório mensal em PDF para levar à consulta.
- Exportação real do painel do pediatra em PDF.
- Controle de permissões por clínica, médico e família.
