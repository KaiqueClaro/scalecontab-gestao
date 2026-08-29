// Biblioteca de scripts padrão (PRD seção 21) — usada no seed e no signup.

export const DEFAULT_SCRIPTS: {
  name: string;
  category: string;
  whenToUse: string;
  content: string;
}[] = [
  {
    name: "Primeiro contato — abordagem direta",
    category: "prospeccao",
    whenToUse: "Prospecção ativa, quando você já sabe que a empresa não tem contador estruturado",
    content:
      "Olá, {{nome}}! Tudo bem? Sou da {{empresa}} e ajudamos escritórios de contabilidade a estruturar o processo comercial e conquistar mais clientes com previsibilidade. Faz sentido eu te mandar uma ideia rápida de como funciona?",
  },
  {
    name: "Primeiro contato — abordagem consultiva",
    category: "prospeccao",
    whenToUse: "Quando o lead veio por indicação ou já demonstrou algum interesse",
    content:
      "Oi, {{nome}}! Vi que vocês estão em um momento de crescimento e imaginei que a parte comercial pode estar sobrecarregando o time. Posso te fazer 2 perguntas rápidas pra entender se faz sentido eu te ajudar?",
  },
  {
    name: "Follow-up #1",
    category: "follow_up",
    whenToUse: "1 a 2 dias após o primeiro contato sem resposta",
    content:
      "Oi, {{nome}}! Só passando pra saber se você viu minha mensagem. Fico à disposição se quiser trocar uma ideia rápida.",
  },
  {
    name: "Follow-up #2",
    category: "follow_up",
    whenToUse: "3 a 5 dias após o primeiro follow-up",
    content:
      "Olá, {{nome}}! Sei que a rotina é corrida — se preferir, posso te mandar um resumo em áudio ou texto, o que for mais fácil pra você.",
  },
  {
    name: "Follow-up #3",
    category: "follow_up",
    whenToUse: "Última tentativa antes de pausar a abordagem",
    content:
      "Oi, {{nome}}! Não quero ser inconveniente — se não for prioridade agora, sem problema. Fico por aqui caso surja o momento certo.",
  },
  {
    name: "Confirmação de reunião",
    category: "reuniao",
    whenToUse: "No dia anterior à reunião agendada",
    content:
      "Olá, {{nome}}! Confirmando nossa conversa amanhã. Qualquer imprevisto, me avisa por aqui que a gente reagenda sem problema.",
  },
  {
    name: "Lembrete de reunião",
    category: "reuniao",
    whenToUse: "1 hora antes da reunião",
    content: "Oi, {{nome}}! Só lembrando da nossa reunião daqui a pouco. Até já!",
  },
  {
    name: "Pós-reunião",
    category: "reuniao",
    whenToUse: "Logo após a reunião, para manter o ritmo",
    content:
      "{{nome}}, foi ótimo conversar com você! Como combinamos, já vou preparar a proposta e te envio ainda essa semana.",
  },
  {
    name: "Envio da proposta",
    category: "proposta",
    whenToUse: "Ao enviar a proposta comercial",
    content:
      "Oi, {{nome}}! Segue a proposta que conversamos. Fico à disposição para qualquer dúvida ou ajuste.",
  },
  {
    name: "Follow-up de proposta",
    category: "proposta",
    whenToUse: "2 a 3 dias após enviar a proposta",
    content:
      "Olá, {{nome}}! Conseguiu dar uma olhada na proposta? Posso esclarecer algum ponto ou ajustar alguma condição.",
  },
  {
    name: "Última tentativa — proposta",
    category: "proposta",
    whenToUse: "Quando a proposta está parada há mais de 1 semana",
    content:
      "{{nome}}, não quero deixar essa proposta esquecida — ela ainda faz sentido pra vocês? Se precisar de mais tempo ou de outra condição, é só falar.",
  },
  {
    name: '"Está caro"',
    category: "objecoes",
    whenToUse: "Quando o lead questiona o valor",
    content:
      "Entendo a preocupação com o investimento. Posso te mostrar o que está incluso e como isso se paga em economia de tempo e organização? Também temos a opção anual com desconto.",
  },
  {
    name: '"Vou pensar"',
    category: "objecoes",
    whenToUse: "Quando o lead pede mais tempo sem dar um motivo claro",
    content:
      "Sem problema! Só pra eu te ajudar melhor: tem algum ponto específico que ficou em dúvida ou é mais uma questão de timing?",
  },
  {
    name: '"Já tenho contador"',
    category: "objecoes",
    whenToUse: "Quando o lead já é cliente de outro escritório",
    content:
      "Que bom que já tem um contador de confiança! Nosso foco aqui é diferente — ajudamos você a estruturar a parte comercial pra crescer com processo. Faz sentido eu te explicar melhor?",
  },
  {
    name: '"Agora não"',
    category: "objecoes",
    whenToUse: "Quando o lead sinaliza que não é o momento",
    content:
      "Tranquilo! Posso te dar um retorno daqui a algumas semanas? Assim você já tem tudo pronto quando fizer sentido para vocês.",
  },
  {
    name: '"Me manda informações"',
    category: "objecoes",
    whenToUse: "Quando o lead pede material antes de conversar",
    content:
      "Claro! Vou te mandar um resumo rápido por aqui. Se fizer sentido, podemos marcar 15 minutos pra eu tirar qualquer dúvida.",
  },
];
