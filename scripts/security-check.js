#!/usr/bin/env node

/**
 * Security validation script for CareConnect
 * Checks for common security issues and misconfigurations
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SECURITY_CHECKS = {
  // Check for hardcoded secrets
  hardcodedSecrets: {
    patterns: [
      /password\s*=\s*['"][^'"]{8,}['"]/, // passwords
      /secret\s*=\s*['"][^'"]{16,}['"]/, // secrets
      /key\s*=\s*['"][^'"]{16,}['"]/, // keys
      /token\s*=\s*['"][^'"]{16,}['"]/, // tokens
      /api[_-]?key\s*=\s*['"][^'"]{16,}['"]/, // api keys
    ],
    files: ['**/*.{js,ts,tsx,jsx,json}'],
    exclude: ['**/node_modules/**', '**/.next/**', '**/dist/**'],
  },

  // Check for insecure dependencies
  insecureDependencies: {
    files: ['package.json', 'package-lock.json'],
  },

  // Check for missing security headers
  securityHeaders: {
    required: [
      'X-Frame-Options',
      'X-Content-Type-Options',
      'X-XSS-Protection',
      'Referrer-Policy',
      'Strict-Transport-Security',
    ],
    configFile: 'next.config.mjs',
  },

  // Check environment variables
  envVariables: {
    required: [
      'NEXTAUTH_SECRET',
      'JWT_SECRET',
      'ENCRYPTION_KEY',
    ],
    exampleFile: '.env.example',
  },

  // Check file permissions
  filePermissions: {
    sensitiveFiles: [
      '.env.local',
      '.env.production',
      'private/',
      'ssl/',
      'certs/',
    ],
  },
};

class SecurityChecker {
  constructor() {
    this.issues = [];
    this.warnings = [];
    this.passed = [];
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅',
    }[type];

    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  async checkHardcodedSecrets() {
    this.log('Checking for hardcoded secrets...');

    const { patterns, files, exclude } = SECURITY_CHECKS.hardcodedSecrets;
    
    // Find all matching files
    const allFiles = this.findFiles(files[0], exclude);
    
    for (const file of allFiles) {
      try {
        const content = fs.readFileSync(file, 'utf8');
        
        for (const pattern of patterns) {
          const matches = content.match(pattern);
          if (matches) {
            this.issues.push(`Hardcoded secret found in ${file}: ${matches[0]}`);
          }
        }
      } catch (error) {
        this.warnings.push(`Could not read file ${file}: ${error.message}`);
      }
    }

    if (this.issues.length === 0) {
      this.passed.push('No hardcoded secrets found');
    }
  }

  async checkInsecureDependencies() {
    this.log('Checking for insecure dependencies...');

    try {
      const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

      // Check for known vulnerable packages (simplified check)
      const vulnerablePackages = [
        'lodash<4.17.21',
        'axios<0.21.1',
        'node-forge<1.3.0',
      ];

      for (const vulnPackage of vulnerablePackages) {
        const [name, version] = vulnPackage.split('<');
        if (dependencies[name]) {
          this.warnings.push(`Potentially vulnerable dependency: ${name}`);
        }
      }

      if (this.warnings.length === 0) {
        this.passed.push('No obviously vulnerable dependencies found');
      }
    } catch (error) {
      this.warnings.push(`Could not check dependencies: ${error.message}`);
    }
  }

  async checkSecurityHeaders() {
    this.log('Checking security headers configuration...');

    try {
      const configContent = fs.readFileSync(SECURITY_CHECKS.securityHeaders.configFile, 'utf8');
      const { required } = SECURITY_CHECKS.securityHeaders;

      for (const header of required) {
        if (!configContent.includes(header)) {
          this.issues.push(`Missing security header: ${header}`);
        }
      }

      if (this.issues.filter(i => i.includes('Missing security header')).length === 0) {
        this.passed.push('All required security headers configured');
      }
    } catch (error) {
      this.warnings.push(`Could not check security headers: ${error.message}`);
    }
  }

  async checkEnvVariables() {
    this.log('Checking environment variables template...');

    try {
      const envExample = fs.readFileSync(SECURITY_CHECKS.envVariables.exampleFile, 'utf8');
      const { required } = SECURITY_CHECKS.envVariables;

      for (const envVar of required) {
        if (!envExample.includes(envVar)) {
          this.issues.push(`Missing environment variable in template: ${envVar}`);
        }
      }

      if (this.issues.filter(i => i.includes('Missing environment variable')).length === 0) {
        this.passed.push('All required environment variables documented');
      }
    } catch (error) {
      this.warnings.push(`Could not check environment variables: ${error.message}`);
    }
  }

  async checkFilePermissions() {
    this.log('Checking sensitive file permissions...');

    const { sensitiveFiles } = SECURITY_CHECKS.filePermissions;

    for (const file of sensitiveFiles) {
      try {
        const stats = fs.statSync(file);
        const mode = (stats.mode & parseInt('777', 8)).toString(8);

        // Check if file is readable by others
        if (mode[2] !== '0') {
          this.issues.push(`Sensitive file ${file} has overly permissive permissions: ${mode}`);
        }
      } catch (error) {
        // File doesn't exist, which is fine for security
      }
    }

    if (this.issues.filter(i => i.includes('overly permissive')).length === 0) {
      this.passed.push('Sensitive files have appropriate permissions');
    }
  }

  async checkGitignore() {
    this.log('Checking .gitignore for security...');

    try {
      const gitignore = fs.readFileSync('.gitignore', 'utf8');
      const requiredEntries = [
        '.env',
        '.env.local',
        '*.key',
        '*.pem',
        'private/',
        'ssl/',
        '*.log',
      ];

      for (const entry of requiredEntries) {
        if (!gitignore.includes(entry)) {
          this.issues.push(`Missing .gitignore entry: ${entry}`);
        }
      }

      if (this.issues.filter(i => i.includes('Missing .gitignore')).length === 0) {
        this.passed.push('Essential .gitignore entries present');
      }
    } catch (error) {
      this.warnings.push(`Could not check .gitignore: ${error.message}`);
    }
  }

  findFiles(pattern, exclude) {
    // Simple file finder - in production, use a proper glob library
    const files = [];
    const extensions = ['.js', '.ts', '.tsx', '.jsx', '.json'];
    
    function scanDirectory(dir) {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules' && item !== '.next') {
          scanDirectory(fullPath);
        } else if (stat.isFile() && extensions.some(ext => item.endsWith(ext))) {
          files.push(fullPath);
        }
      }
    }

    try {
      scanDirectory('.');
    } catch (error) {
      this.warnings.push(`Could not scan directory: ${error.message}`);
    }

    return files;
  }

  async generateSecret(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  async run() {
    this.log('🔒 Starting CareConnect Security Check 🔒');

    await this.checkHardcodedSecrets();
    await this.checkInsecureDependencies();
    await this.checkSecurityHeaders();
    await this.checkEnvVariables();
    await this.checkFilePermissions();
    await this.checkGitignore();

    // Summary
    console.log('\n📊 Security Check Summary');
    console.log('========================');
    
    if (this.issues.length > 0) {
      console.log('\n❌ Issues Found:');
      this.issues.forEach(issue => console.log(`  - ${issue}`));
    }

    if (this.warnings.length > 0) {
      console.log('\n⚠️ Warnings:');
      this.warnings.forEach(warning => console.log(`  - ${warning}`));
    }

    if (this.passed.length > 0) {
      console.log('\n✅ Passed Checks:');
      this.passed.forEach(pass => console.log(`  - ${pass}`));
    }

    // Generate secrets if needed
    if (process.argv.includes('--generate-secrets')) {
      console.log('\n🔑 Generated Secrets:');
      console.log(`NEXTAUTH_SECRET=${await this.generateSecret(64)}`);
      console.log(`JWT_SECRET=${await this.generateSecret(64)}`);
      console.log(`ENCRYPTION_KEY=${await this.generateSecret(32)}`);
    }

    // Exit with appropriate code
    const exitCode = this.issues.length > 0 ? 1 : 0;
    process.exit(exitCode);
  }
}

// Run the security checker
if (require.main === module) {
  const checker = new SecurityChecker();
  checker.run().catch(error => {
    console.error('Security check failed:', error);
    process.exit(1);
  });
}

module.exports = SecurityChecker;
