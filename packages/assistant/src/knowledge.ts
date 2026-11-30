export interface KnowledgeChunk {
  id: string;
  topic: string;
  text: string;
  sourceTitle: string;
  sourceUrl: string;
}

const CHUNKS: KnowledgeChunk[] = [
  {
    id: "interstate-sale",
    topic: "inter-state sale composition",
    text: "A composition dealer may buy from another state. A composition dealer may not sell to another state. Those sales need the regular scheme.",
    sourceTitle: "GST Council composition guidance",
    sourceUrl: "https://tutorial.gst.gov.in/",
  },
  {
    id: "cmp08",
    topic: "cmp-08 quarterly payment",
    text: "CMP-08 is the quarterly statement for a composition dealer. The tax is paid by the 18th of the month after the quarter. A nil quarter can still be filed.",
    sourceTitle: "CMP-08 on the GST portal",
    sourceUrl: "https://www.gst.gov.in/",
  },
  {
    id: "bill-of-supply",
    topic: "bill of supply",
    text: "A composition dealer issues a Bill of Supply, not a tax invoice, and does not collect GST from the customer.",
    sourceTitle: "Bill of Supply",
    sourceUrl: "https://tutorial.gst.gov.in/",
  },
  {
    id: "itc",
    topic: "input tax credit composition",
    text: "A composition dealer does not claim input tax credit. Purchase GST is part of the cost of the goods.",
    sourceTitle: "Composition and input tax credit",
    sourceUrl: "https://cbic-gst.gov.in/",
  },
  {
    id: "gstr4",
    topic: "gstr-4 yearly",
    text: "GSTR-4 is the yearly return for a composition dealer. It is due after the financial year ends.",
    sourceTitle: "GSTR-4",
    sourceUrl: "https://www.gst.gov.in/",
  },
  {
    id: "regular",
    topic: "regular scheme gstr-1 gstr-3b",
    text: "A regular dealer issues tax invoices, files GSTR-1 for outward supplies, and GSTR-3B for tax payable after eligible input credit.",
    sourceTitle: "Returns for regular taxpayers",
    sourceUrl: "https://www.gst.gov.in/",
  },
  {
    id: "notice",
    topic: "gst notice",
    text: "If a GST notice arrives, read the section it cites, keep the reply date, and ask a GST professional before you respond. Do not ignore it.",
    sourceTitle: "Responding to a GST notice",
    sourceUrl: "https://www.gst.gov.in/",
  },
];

export function searchKnowledge(question: string): KnowledgeChunk[] {
  const words = question.toLowerCase().split(/[^a-z0-9\u0900-\u097f\u0c00-\u0c7f]+/).filter((word) => word.length > 2);
  const ranked = CHUNKS.map((chunk) => {
    const hay = `${chunk.topic} ${chunk.text}`.toLowerCase();
    const score = words.reduce((sum, word) => sum + (hay.includes(word) ? 1 : 0), 0);
    return { chunk, score };
  })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);
  if (/state|interstate|dusre|doosri/.test(question.toLowerCase())) {
    const hit = CHUNKS.find((chunk) => chunk.id === "interstate-sale");
    if (hit) return [hit];
  }
  return ranked.slice(0, 3).map((row) => row.chunk);
}

export function knowledgeTopics(): KnowledgeChunk[] {
  return CHUNKS;
}
