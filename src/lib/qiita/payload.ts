export type QiitaTag = { name: string };
export type QiitaItemPayload = {
  title: string;
  body: string;
  tags: QiitaTag[];
  private?: boolean;
};

export function buildQiitaPayload(input: { title: string; body: string; tags: QiitaTag[]; private?: boolean }): QiitaItemPayload {
  return {
    title: input.title.trim(),
    body: input.body.trim(),
    tags: input.tags,
    private: input.private ?? false
  };
}

