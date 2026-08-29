export const STAGES = [
  { key: "novo_lead", label: "Novo lead" },
  { key: "abordado", label: "Abordado" },
  { key: "respondeu", label: "Respondeu" },
  { key: "qualificado", label: "Qualificado" },
  { key: "reuniao", label: "Reunião" },
  { key: "proposta", label: "Proposta" },
  { key: "ganho", label: "Ganho" },
  { key: "perdido", label: "Perdido" },
] as const;

export type StageKey = (typeof STAGES)[number]["key"];

export const STAGE_LABEL: Record<string, string> = Object.fromEntries(
  STAGES.map((s) => [s.key, s.label])
);

export const ACTIVITY_TYPE_LABEL: Record<string, string> = {
  prospecting: "Novo contato",
  follow_up: "Follow-up",
  meeting: "Reunião",
  proposal: "Proposta",
  other: "Outro",
};

export const LOST_REASONS = [
  { key: "preco", label: "Preço" },
  { key: "nao_respondeu", label: "Não respondeu" },
  { key: "ja_possui_fornecedor", label: "Já possui fornecedor" },
  { key: "sem_interesse", label: "Sem interesse" },
  { key: "momento_inadequado", label: "Momento inadequado" },
  { key: "nao_qualificado", label: "Não qualificado" },
  { key: "concorrente", label: "Concorrente" },
  { key: "outro", label: "Outro" },
];

export const SOURCES = [
  { key: "indicacao", label: "Indicação" },
  { key: "prospeccao_ativa", label: "Prospecção ativa" },
  { key: "trafego_pago", label: "Tráfego pago" },
  { key: "redes_sociais", label: "Redes sociais" },
  { key: "parcerias", label: "Parcerias" },
  { key: "outros", label: "Outros" },
];

export function whatsappLink(phone: string, message?: string) {
  const digits = phone.replace(/\D/g, "");
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  const base = `https://wa.me/${withCountry}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
