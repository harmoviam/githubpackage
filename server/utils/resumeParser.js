const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

/**
 * Parse resume file and extract information
 * Supports PDF and Word documents (.docx)
 */
class ResumeParser {
  /**
   * Parse resume file and extract structured data
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} mimeType - File MIME type
   * @returns {Promise<Object>} Parsed resume data
   */
  static async parseResume(fileBuffer, mimeType) {
    let text = '';

    try {
      // Extract text based on file type
      if (mimeType === 'application/pdf') {
        const data = await pdfParse(fileBuffer);
        text = data.text;
      } else if (
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'application/msword'
      ) {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        text = result.value;
      } else {
        throw new Error('Unsupported file type. Please upload PDF or Word document.');
      }

      // Parse the extracted text
      return this.extractResumeData(text);
    } catch (error) {
      console.error('Resume parsing error:', error);
      throw new Error(`Failed to parse resume: ${error.message}`);
    }
  }

  /**
   * Extract structured data from resume text
   * @param {string} text - Raw resume text
   * @returns {Object} Structured resume data
   */
  static extractResumeData(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    const data = {
      fullName: this.extractName(lines),
      email: this.extractEmail(text),
      phone: this.extractPhone(text),
      location: this.extractLocation(lines),
      skills: this.extractSkills(text, lines),
      experience: this.extractExperience(lines),
      education: this.extractEducation(lines),
      bio: this.extractBio(lines)
    };

    return data;
  }

  /**
   * Extract name (usually first line or after "Name:")
   */
  static extractName(lines) {
    // Look for "Name:" pattern
    for (let i = 0; i < Math.min(10, lines.length); i++) {
      if (lines[i].toLowerCase().includes('name:')) {
        return lines[i].replace(/name:/i, '').trim();
      }
    }
    
    // If no "Name:" found, use first substantial line
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const line = lines[i];
      // Skip common headers
      if (!line.match(/^(resume|cv|curriculum vitae|contact|email|phone)$/i) && 
          line.length > 3 && 
          line.split(' ').length <= 4) {
        return line;
      }
    }
    
    return '';
  }

  /**
   * Extract email address
   */
  static extractEmail(text) {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const matches = text.match(emailRegex);
    return matches ? matches[0] : '';
  }

  /**
   * Extract phone number
   */
  static extractPhone(text) {
    // Match various phone formats
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const matches = text.match(phoneRegex);
    if (matches) {
      return matches[0].trim();
    }
    
    // Try international format
    const intlRegex = /\+?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}/g;
    const intlMatches = text.match(intlRegex);
    return intlMatches ? intlMatches[0].trim() : '';
  }

  /**
   * Extract location/address
   */
  static extractLocation(lines) {
    const locationKeywords = ['address', 'location', 'city', 'state', 'country'];
    
    for (let i = 0; i < Math.min(15, lines.length); i++) {
      const line = lines[i].toLowerCase();
      if (locationKeywords.some(keyword => line.includes(keyword + ':'))) {
        return lines[i].replace(new RegExp(`(${locationKeywords.join('|')}):`, 'i'), '').trim();
      }
    }
    
    // Look for common location patterns
    for (let i = 0; i < Math.min(10, lines.length); i++) {
      const line = lines[i];
      // Match city, state or city, country patterns
      if (line.match(/^[A-Z][a-z]+,\s*[A-Z][a-z]+/)) {
        return line;
      }
    }
    
    return '';
  }

  /**
   * Extract skills
   */
  static extractSkills(text, lines) {
    const skills = [];
    const commonSkills = [
      'javascript', 'python', 'java', 'react', 'node.js', 'sql', 'html', 'css',
      'angular', 'vue', 'typescript', 'php', 'ruby', 'go', 'c++', 'c#', '.net',
      'aws', 'azure', 'docker', 'kubernetes', 'git', 'mongodb', 'postgresql',
      'mysql', 'redis', 'express', 'django', 'flask', 'spring', 'laravel',
      'machine learning', 'ai', 'data science', 'agile', 'scrum', 'devops',
      'project management', 'leadership', 'communication', 'teamwork'
    ];

    // Look for "Skills:" section
    let inSkillsSection = false;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      
      if (line.includes('skill')) {
        inSkillsSection = true;
        continue;
      }
      
      if (inSkillsSection) {
        // Stop at next major section
        if (line.match(/^(experience|education|work|employment|projects|summary|objective)/i)) {
          break;
        }
        
        // Extract skills from this line
        const lineSkills = this.extractSkillsFromLine(lines[i], commonSkills);
        skills.push(...lineSkills);
      }
    }

    // Also search entire text for common skills
    const textLower = text.toLowerCase();
    commonSkills.forEach(skill => {
      if (textLower.includes(skill.toLowerCase()) && !skills.includes(skill)) {
        skills.push(skill);
      }
    });

    return [...new Set(skills)].slice(0, 20); // Remove duplicates, limit to 20
  }

  /**
   * Extract skills from a line of text
   */
  static extractSkillsFromLine(line, commonSkills) {
    const skills = [];
    const separators = [',', '|', '•', '-', ';', '/'];
    
    // Split by common separators
    let parts = [line];
    separators.forEach(sep => {
      parts = parts.flatMap(part => part.split(sep));
    });
    
    parts.forEach(part => {
      const trimmed = part.trim();
      // Check if it matches a common skill
      commonSkills.forEach(skill => {
        if (trimmed.toLowerCase().includes(skill.toLowerCase()) && 
            !skills.includes(skill) &&
            trimmed.length < 50) {
          skills.push(skill);
        }
      });
      
      // If it's a short capitalized word/phrase, might be a skill
      if (trimmed.length > 2 && trimmed.length < 30 && 
          trimmed.split(' ').length <= 3 &&
          !trimmed.match(/^\d+$/) &&
          !trimmed.match(/^[a-z]+$/)) {
        // Check if it's not a date or common word
        if (!trimmed.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4})/i) &&
            !['the', 'and', 'or', 'with', 'from', 'to'].includes(trimmed.toLowerCase())) {
          skills.push(trimmed);
        }
      }
    });
    
    return skills;
  }

  /**
   * Extract work experience
   */
  static extractExperience(lines) {
    const experience = [];
    let inExperienceSection = false;
    let currentExp = null;
    
    const experienceKeywords = ['experience', 'employment', 'work history', 'professional experience'];
    const datePattern = /(\d{4}|\w+\s+\d{4}|present|current)/i;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineLower = line.toLowerCase();
      
      // Check if we're entering experience section
      if (experienceKeywords.some(keyword => lineLower.includes(keyword))) {
        inExperienceSection = true;
        continue;
      }
      
      // Stop at education section
      if (inExperienceSection && lineLower.match(/^(education|skills|projects|summary)/i)) {
        break;
      }
      
      if (inExperienceSection) {
        // Check if line contains a date (likely start of new experience)
        if (datePattern.test(line)) {
          // Save previous experience if exists
          if (currentExp && currentExp.title) {
            experience.push(currentExp);
          }
          
          // Start new experience
          currentExp = {
            title: '',
            company: '',
            period: line.match(datePattern)[0],
            description: ''
          };
          
          // Try to extract title and company from this line
          const parts = line.split(/\s+-\s+|,\s+/);
          if (parts.length >= 2) {
            currentExp.title = parts[0].trim();
            currentExp.company = parts[1].trim();
          } else {
            currentExp.title = line.replace(datePattern, '').trim();
          }
        } else if (currentExp) {
          // Add to current experience description
          if (line.length > 10) {
            currentExp.description += (currentExp.description ? ' ' : '') + line;
          }
          
          // Try to extract title/company if not set
          if (!currentExp.title && line.length < 100) {
            const parts = line.split(/\s+-\s+|,\s+|at\s+/i);
            if (parts.length >= 2) {
              currentExp.title = parts[0].trim();
              currentExp.company = parts.slice(1).join(' ').trim();
            } else {
              currentExp.title = line;
            }
          }
        }
      }
    }
    
    // Add last experience
    if (currentExp && currentExp.title) {
      experience.push(currentExp);
    }
    
    return experience.slice(0, 10); // Limit to 10 experiences
  }

  /**
   * Extract education
   */
  static extractEducation(lines) {
    const education = [];
    let inEducationSection = false;
    
    const educationKeywords = ['education', 'academic', 'qualifications'];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineLower = line.toLowerCase();
      
      if (educationKeywords.some(keyword => lineLower.includes(keyword))) {
        inEducationSection = true;
        continue;
      }
      
      if (inEducationSection) {
        // Stop at next major section
        if (lineLower.match(/^(experience|skills|projects|summary|certifications)/i)) {
          break;
        }
        
        // Look for degree patterns
        const degreePattern = /(bachelor|master|phd|doctorate|diploma|certificate|degree|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|m\.?b\.?a)/i;
        if (degreePattern.test(line)) {
          const parts = line.split(/\s+-\s+|,\s+|from\s+|at\s+/i);
          const edu = {
            degree: '',
            institution: '',
            year: ''
          };
          
          // Extract degree
          const degreeMatch = line.match(degreePattern);
          if (degreeMatch) {
            edu.degree = degreeMatch[0];
          }
          
          // Extract institution
          if (parts.length >= 2) {
            edu.institution = parts[parts.length - 1].trim();
          }
          
          // Extract year
          const yearMatch = line.match(/\d{4}/);
          if (yearMatch) {
            edu.year = yearMatch[0];
          }
          
          if (edu.degree) {
            education.push(edu);
          }
        }
      }
    }
    
    return education.slice(0, 5); // Limit to 5 education entries
  }

  /**
   * Extract bio/summary
   */
  static extractBio(lines) {
    const summaryKeywords = ['summary', 'objective', 'profile', 'about', 'bio'];
    let bio = '';
    let inSummarySection = false;
    
    for (let i = 0; i < Math.min(20, lines.length); i++) {
      const line = lines[i];
      const lineLower = line.toLowerCase();
      
      if (summaryKeywords.some(keyword => lineLower.includes(keyword))) {
        inSummarySection = true;
        continue;
      }
      
      if (inSummarySection) {
        // Stop at next major section
        if (lineLower.match(/^(experience|education|skills|work)/i)) {
          break;
        }
        
        if (line.length > 20) {
          bio += (bio ? ' ' : '') + line;
        }
      }
    }
    
    // If no summary section, use first few substantial lines
    if (!bio) {
      for (let i = 0; i < Math.min(5, lines.length); i++) {
        const line = lines[i];
        if (line.length > 30 && 
            !line.match(/^(name|email|phone|address|contact)/i) &&
            !this.extractEmail(line) &&
            !this.extractPhone(line)) {
          bio += (bio ? ' ' : '') + line;
          if (bio.length > 200) break;
        }
      }
    }
    
    return bio.substring(0, 500); // Limit to 500 characters
  }
}

module.exports = ResumeParser;

