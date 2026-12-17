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
