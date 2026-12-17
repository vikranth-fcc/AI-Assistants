# Pester 3 tests of the text measurement in validate-release.ps1 (FIN-51). Run: Invoke-Pester .\scripts
. (Join-Path $PSScriptRoot 'validate-release.ps1')

Describe 'Get-AgentText' {
    It 'returns the first text block and counts a CRLF line end as one character' {
        $file = Join-Path $TestDrive 'text.md'
        [IO.File]::WriteAllText($file, "# Title`r`n`r`n``````text`r`nab`r`ncd`r`n```````r`n`r`n``````text`r`nsecond`r`n```````r`n")
        Get-AgentText $file | Should Be "ab`ncd`n"
    }

    It 'fails when the file has no text block' {
        $file = Join-Path $TestDrive 'none.md'
        [IO.File]::WriteAllText($file, "no block")
        { Get-AgentText $file } | Should Throw
    }
}

Describe 'Get-InstructionLength' {
    It 'adds the common block, one empty line, and the main text' {
        $commonFile = Join-Path $TestDrive 'common.md'
        $mainFile = Join-Path $TestDrive 'main.md'
        [IO.File]::WriteAllText($commonFile, "``````text`n12345`n```````n")
        [IO.File]::WriteAllText($mainFile, "``````text`nabc`n```````n")
        Get-InstructionLength $commonFile $mainFile | Should Be 12
    }

    It 'measures the real common block and main text' {
        $root = Split-Path $PSScriptRoot -Parent
        $length = Get-InstructionLength (Join-Path $root '.github\docs\standards\agent-common-instructions.md') `
            (Join-Path $root '.github\docs\finance-agent\agent-texts\main.md')
        $length | Should BeGreaterThan 8000
    }
}

Describe 'Get-LengthState' {
    It 'passes up to the confirmed length' { Get-LengthState 8897 8897 10000 | Should Be 'PASS' }
    It 'warns above the confirmed length' { Get-LengthState 8898 8897 10000 | Should Be 'WARN' }
    It 'fails above the maximum' { Get-LengthState 10001 8897 10000 | Should Be 'FAIL' }
}

Describe 'Get-DescriptionProblems' {
    $skills = 'vendor-reports', 'sales-orders'

    It 'accepts both parts with known Skills' {
        @(Get-DescriptionProblems 'Use only for: balances. Do not use for: orders (sales-orders); aging (vendor-reports).' $skills).Count | Should Be 0
    }
    It 'reports a missing use-only part' {
        Get-DescriptionProblems 'Balances. Do not use for: orders (sales-orders).' $skills | Should Be 'does not start with "Use only for:"'
    }
    It 'reports a missing do-not-use part' {
        Get-DescriptionProblems 'Use only for: balances. Not for orders.' $skills | Should Be 'has no "Do not use for:"'
    }
    It 'reports an unknown Skill in the exclusions' {
        Get-DescriptionProblems 'Use only for: balances. Do not use for: aging (vendor-aging).' $skills | Should Be 'names the unknown Skill vendor-aging'
    }
}

Describe 'Get-SkillDescriptions' {
    It 'reads both ways the setup documents write a description' {
        $file = Join-Path $TestDrive 'setup.md'
        [IO.File]::WriteAllText($file, 'Skill `a`. Description ("When will this be used"): "first." | When will this be used | The agent chooses, based on description: "second." |')
        @(Get-SkillDescriptions @($file)) -join '|' | Should Be 'first.|second.'
    }
    It 'finds a description for every Finance Skill in the real documents' {
        $root = Split-Path $PSScriptRoot -Parent
        $texts = Join-Path $root '.github\docs\finance-agent\agent-texts'
        $count = @(Get-SkillDescriptions @((Join-Path $root '.github\docs\finance-agent\instructions.md'), (Join-Path $texts 'exchange-rates.md'))).Count
        $count | Should Be @(Get-ChildItem $texts -Filter *.md | Where-Object Name -ne 'main.md').Count
    }
}
