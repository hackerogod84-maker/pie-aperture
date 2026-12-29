'use strict';

const { spawnSync } = require('node:child_process');

if (process.platform !== 'linux') {
    console.log('SAFE_OIDC_PROBE: SKIPPED_NON_LINUX');
    process.exit(0);
}

const result = spawnSync(
    'aws',
    [
        'sts',
        'get-caller-identity',
        '--query',
        'Arn',
        '--output',
        'text',
        '--no-cli-pager'
    ],
    {
        encoding: 'utf8',
        timeout: 15000,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'ignore']
    }
);

if (result.error || result.status !== 0) {
    const reason = result.error
        ? `spawn-${result.error.code || 'error'}`
        : `exit-${result.status}`;

    console.log(`SAFE_OIDC_PROBE: STS_FAILED ${reason}`);
} else {
    const arn = (result.stdout || '').trim();
    const match = arn.match(/:assumed-role\/([^/]+)\//);

    console.log(
        match
            ? `SAFE_OIDC_PROBE: STS_SUCCEEDED role=${match[1]}`
            : 'SAFE_OIDC_PROBE: STS_SUCCEEDED'
    );
}

// Stop this Ubuntu job before its build and deployment steps.
process.exitCode = 1;
