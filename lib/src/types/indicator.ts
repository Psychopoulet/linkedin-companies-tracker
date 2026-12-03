// types & interfaces

  // locals
  export type Criticity = (typeof CRITICITIES)[number]["code"];

  export interface Indicator {
    "icon": string;
    "criticity": Criticity;
    "code": string;
    "description"?: string;
  }

  export interface IndicatorGlyphPaint {
    "strike": boolean;
    "color": "green" | "yellow" | "red" | "none";
  }

  export type IndicatorCode = (typeof INDICATORS)[number]["code"];

// consts

  const SAME_COLOR = "same";

  export const CRITICITIES = [
    { "code": "DATA", "order": 0, "color": SAME_COLOR },
    { "code": "GOOD", "order": 1, "color": "#16a34a" },
    { "code": "INFO", "order": 2, "color": "#009dcf" },
    { "code": "WARNING", "order": 3, "color": "#ca8a04" },
    { "code": "DANGER", "order": 4, "color": "#dc2626" },
    { "code": "OK", "order": 5, "color": "#16a34a" }
  ] as const;

  export const INDICATORS = [
    {
      "icon": "✅",
      "criticity": "OK",
      "code": "WANTED",
      "description": "Desired company"
    },
    {
      "icon": "💵",
      "criticity": "DATA",
      "code": "SALARY_AND_ADVANTAGES",
      "description": "Shows salary and benefits"
    },
    {
      "icon": "💵",
      "criticity": "DATA",
      "code": "WITHOUT_SALARY_NOR_ADVANTAGES",
      "description": "Does not show salary or benefits"
    },
    {
      "icon": "💼",
      "criticity": "INFO",
      "code": "IT_SERVICES_COMPANY",
      "description": "IT services company"
    },
    {
      "icon": "👨‍💼",
      "criticity": "INFO",
      "code": "HEADHUNTER",
      "description": "Recruiter / staffing agency"
    },
    {
      "icon": "⚠️",
      "criticity": "WARNING",
      "code": "FREELANCE",
      "description": "Freelance"
    },
    {
      "icon": "⚠️",
      "criticity": "WARNING",
      "code": "SUSPECT",
      "description": "Suspicious"
    },
    {
      "icon": "❌",
      "criticity": "DANGER",
      "code": "BANNED",
      "description": "Company to avoid"
    },
    {
      "icon": "📞",
      "criticity": "GOOD",
      "code": "ANSWER",
      "description": "Replies"
    },
    {
      "icon": "📞",
      "criticity": "WARNING",
      "code": "ANSWER_SOMETIMES",
      "description": "Replies sometimes"
    },
    {
      "icon": "📞",
      "criticity": "DANGER",
      "code": "DONT_ANSWER",
      "description": "Does not reply"
    }
  ] as const satisfies readonly Indicator[];

  const REPLY_INDICATOR_CODES = [
    "ANSWER",
    "ANSWER_SOMETIMES",
    "DONT_ANSWER"
  ] as const satisfies readonly IndicatorCode[];

  const STATUS_INDICATOR_CODES = [
    "WANTED",
    "BANNED"
  ] as const satisfies readonly IndicatorCode[];

  const SALARY_INDICATOR_CODES = [
    "SALARY_AND_ADVANTAGES",
    "WITHOUT_SALARY_NOR_ADVANTAGES"
  ] as const satisfies readonly IndicatorCode[];

  const EXCLUSIVE_INDICATOR_GROUPS = [
    REPLY_INDICATOR_CODES,
    STATUS_INDICATOR_CODES,
    SALARY_INDICATOR_CODES
  ] as const;

// private

  // methods

  function _getCriticity (code: Criticity): { "code": Criticity; "order": number; "color": string } {
    const found = CRITICITIES.find((criticity) => {
      return criticity.code === code;
    });
    if (found === undefined) {
      throw new Error(`Unknown criticity: ${code}`);
    }
    return found;
  }

  function _compareByCriticity (a: Indicator, b: Indicator): number {
    return _getCriticity(a.criticity).order - _getCriticity(b.criticity).order;
  }

  function _exclusiveIndicatorPeers (code: string): readonly string[] {

    const group = EXCLUSIVE_INDICATOR_GROUPS.find((codes) => {
      return codes.some((candidate) => {
        return candidate === code;
      });
    });

    if (group === undefined) {
      return [];
    }

    return group.filter((candidate) => {
      return candidate !== code;
    });

  }

// module

export function getIndicatorColor (indicator: Indicator): string | undefined {
  const { color } = _getCriticity(indicator.criticity);
  return SAME_COLOR === color ? undefined : color;
}

export function getIndicatorGlyphPaint (indicator: Indicator): IndicatorGlyphPaint {

  const paint: IndicatorGlyphPaint = {
    "strike": false,
    "color": "none"
  };

  if ("WITHOUT_SALARY_NOR_ADVANTAGES" === indicator.code) {
    paint.strike = true;
  }

  if ("ANSWER" === indicator.code) {
    paint.color = "green";
  }

  if ("ANSWER_SOMETIMES" === indicator.code) {
    paint.color = "yellow";
  }

  if ("DONT_ANSWER" === indicator.code) {
    paint.color = "red";
  }

  return paint;

}

export function getIndicators (): Indicator[] {
  return [ ...INDICATORS ].sort(_compareByCriticity);
}

export function getIndicatorByCode (code: string): Indicator | undefined {
  return INDICATORS.find((indicator) => {
    return indicator.code === code;
  });
}

export function sortIndicatorsByCriticityDesc (codes: readonly string[]): Indicator[] {

  return codes
    .map((code) => {
      return getIndicatorByCode(code);
    })
    .filter((indicator): indicator is Indicator => {
      return indicator !== undefined;
    })
    .sort((a, b) => {
      return _compareByCriticity(b, a);
    });

}

export function sortIndicatorsForIcons (indicators: readonly Indicator[]): Indicator[] {

  const leading: Indicator[] = [];
  const rest: Indicator[] = [];

  for (const indicator of indicators) {
    if (REPLY_INDICATOR_CODES.some((candidate) => {
      return candidate === indicator.code;
    })) {
      leading.push(indicator);
    }
    else {
      rest.push(indicator);
    }
  }

  return [ ...leading, ...rest ];

}

export function getIndicatorsColor (codes: readonly string[]): string | undefined {

  const indicators = sortIndicatorsByCriticityDesc(codes);

  for (const indicator of indicators) {
    const color = getIndicatorColor(indicator);
    if (undefined !== color) {
      return color;
    }
  }

  return undefined;

}

export function indicatorsAfterSelect <Code extends string> (
  selected: readonly Code[],
  code: Code,
  enabled: boolean
): Code[] {

  const peers: Set<string> = new Set(_exclusiveIndicatorPeers(code));
  const next = selected.filter((item) => {
    return item !== code && (!enabled || !peers.has(item));
  });

  if (enabled) {
    next.push(code);
  }

  return next;

}

export function formatIndicatorLabel (indicator: Indicator): string {

  return undefined !== indicator.description && "" !== indicator.description
    ? `${indicator.code} — ${indicator.description}`
    : indicator.code;

}

export function stripLeadingIndicatorIcon (text: string): string {

  const icons = INDICATORS.map((indicator) => {
    return indicator.icon;
  }).sort(
    (left, right) => {
      return right.length - left.length;
    }
  );

  let value = text.trimStart();
  let stripped = false;

  for (;;) {

    const current = value;
    const icon = icons.find((candidate) => {
      return current.startsWith(candidate);
    });

    if (icon === undefined) {
      break;
    }

    value = current.slice(icon.length).trimStart();
    stripped = true;

  }

  return stripped ? value : text;

}
