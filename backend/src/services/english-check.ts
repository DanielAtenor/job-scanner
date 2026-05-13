/**
 * English-Friendly Check Service
 * Determines if a job requires English language skills
 */

export class EnglishCheckService {
  private requiresLanguagePatterns = [
    /\b(dutch|french|german|spanish|italian|portuguese|swedish|norwegian|danish|finnish|polish|czech|hungarian|romanian|bulgarian|greek|turkish)\s+is\s+required/gi,
    /\brequires?\s+(fluency\s+in|knowledge\s+of|understanding\s+of)?\s*(dutch|french|german|spanish|italian|portuguese|swedish|norwegian|danish|finnish|polish|czech|hungarian|romanian|bulgarian|greek|turkish)/gi,
    /fluent\s+(in|with)\s+(dutch|french|german|spanish|italian|portuguese|swedish|norwegian|danish|finnish|polish|czech|hungarian|romanian|bulgarian|greek|turkish)/gi,
    /\b(dutch|french|german|spanish|italian|portuguese|swedish|norwegian|danish|finnish|polish|czech|hungarian|romanian|bulgarian|greek|turkish)\s+language\s+required/gi,
    /speak(?:ing)?\s+(dutch|french|german|spanish|italian|portuguese|swedish|norwegian|danish|finnish|polish|czech|hungarian|romanian|bulgarian|greek|turkish)/gi,
  ];

  private englishOnlyPatterns = [
    /english\s+speaking/gi,
    /english\s+only/gi,
    /english\s+language\s+only/gi,
  ];

  checkEnglishFriendly(description: string): boolean {
    if (!description) {
      return true; // Assume friendly if no description
    }

    // If it explicitly requires English only, it's friendly
    if (this.englishOnlyPatterns.some((pattern) => pattern.test(description))) {
      return true;
    }

    // If it requires other specific languages, it's not English-friendly
    if (this.requiresLanguagePatterns.some((pattern) => pattern.test(description))) {
      return false;
    }

    // Check for Dutch-specific language requirements (common in Netherlands)
    const dutchPatterns = [
      /\bervaring\s+met\s+nederlands/gi,
      /\bvloeiend\s+nederlands/gi,
      /nederlandse\s+taal/gi,
      /nederlands\s+is\s+vereist/gi,
    ];

    if (dutchPatterns.some((pattern) => pattern.test(description))) {
      return false;
    }

    // If no language requirements mentioned, assume English-friendly
    return true;
  }

  extractLanguageRequirements(description: string): string[] {
    const languages: string[] = [];
    const languageMap: Record<string, string> = {
      dutch: 'Dutch',
      french: 'French',
      german: 'German',
      spanish: 'Spanish',
      italian: 'Italian',
      portuguese: 'Portuguese',
      swedish: 'Swedish',
      norwegian: 'Norwegian',
      danish: 'Danish',
      finnish: 'Finnish',
      polish: 'Polish',
      czech: 'Czech',
      hungarian: 'Hungarian',
      romanian: 'Romanian',
      bulgarian: 'Bulgarian',
      greek: 'Greek',
      turkish: 'Turkish',
    };

    for (const [key, name] of Object.entries(languageMap)) {
      if (new RegExp(`\\b${key}\\b`, 'gi').test(description)) {
        languages.push(name);
      }
    }

    return [...new Set(languages)]; // Remove duplicates
  }
}
