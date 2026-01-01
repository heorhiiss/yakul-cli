import { container } from "../../container";

import uk from "./locales/uk.json";
import en from "./locales/en.json";

import { TranslationError } from "./translation-service.errors";

export type LANGUAGE = "en";

export type TranslationKey = keyof typeof en;

export class TranslationService {
  messages = { en };
  defaultLanguage: LANGUAGE = "en";
  supportedLanguages = ["en"] as const;
  language: LANGUAGE = this.getDeviceLanguage();

  translate(key: TranslationKey, values: Record<string, string> = {}): string {
    const message = this.messages[this.language][key];

    if (!message) {
      throw new TranslationError(key);
    }

    return this.template(message, values);
  }

  setLanguage(language: LANGUAGE) {
    this.language = language;
  }

  getDeviceLanguage(): LANGUAGE {
    const lang = this.parseDeviceLanguage();

    if (this.supportedLanguages.includes(lang as LANGUAGE)) {
      return lang as LANGUAGE;
    }

    return this.defaultLanguage;
  }

  private parseDeviceLanguage(): string {
    const envLang = process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || process.env.LANGUAGE;

    if (envLang) {
      const match = envLang.match(/^[a-zA-Z]{2}/);
      if (match) return match[0].toLowerCase() as LANGUAGE;
    }

    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    const code = locale.split(/[-_]/)[0];
    return code.toLowerCase() as LANGUAGE;
  }

  private template(str: string, values: Record<string, any>): string {
    return str.replace(/\{([^}]+)\}/g, (_, key) => {
      const value = values[key];
      return value !== undefined ? String(value) : `{${key}}`;
    });
  }
}

container.bind(TranslationService).toSelf().inSingletonScope();
