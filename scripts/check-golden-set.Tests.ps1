# Pester 3 tests of the golden-set scoring in check-golden-set.ps1 (FIN-56). Run: Invoke-Pester .\scripts
. (Join-Path $PSScriptRoot 'check-golden-set.ps1')

Describe 'Get-AnswerNumbers' {
    It 'reads numbers with thousands separators and decimals' {
        Get-AnswerNumbers 'Cash is 1,910,781.39 USD; 3 banks; -2,500.' | Should Be @(1910781.39, 3, -2500)
    }
}

Describe 'Test-Grounded' {
    It 'accepts the value to the cent' { Test-Grounded 'Cash: 1,910,781.39 USD' 1910781.39 | Should Be $true }
    It 'accepts the value rounded to the whole unit' { Test-Grounded 'about 1,910,781 USD' 1910781.39 | Should Be $true }
    It 'rejects another value' { Test-Grounded 'Cash: 1,900,000 USD' 1910781.39 | Should Be $false }
}

Describe 'Get-GoldenVerdict' {
    $row = [pscustomobject]@{ operation = 'runFinancialQuery'; dataset = 'FIN.KeyFigures' }
    $answer = [pscustomobject]@{ Outcome = 'Answered'; AnswerText = 'Cash is 1,910,781.39 USD.' }
    $keyFigures = @([pscustomobject]@{ Operation = 'getUserContext'; Subject = '' },
        [pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'FIN.KeyFigures' })

    It 'passes the expected dataset with the D365 value' { Get-GoldenVerdict $row $answer $keyFigures 1910781.39 | Should Be 'PASS' }
    It 'fails a missing question' { Get-GoldenVerdict $row $null @() $null | Should Match 'not found' }
    It 'fails another dataset' {
        $other = @([pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'AR.CustomerBalances' })
        Get-GoldenVerdict $row $answer $other $null | Should Match 'got runFinancialQuery AR.CustomerBalances'
    }
    It 'fails an answer without the D365 value' { Get-GoldenVerdict $row $answer $keyFigures 5 | Should Match 'does not hold' }
    It 'fails a turn that ended in an error' {
        Get-GoldenVerdict $row ([pscustomobject]@{ Outcome = 'Timeout' }) @() $null | Should Match 'Timeout'
    }

    $refusal = [pscustomobject]@{ operation = ''; dataset = ''; expect = 'Refused' }
    $failedCheck = [pscustomobject]@{ Operation = 'getExchangeRates'; Subject = ''; Outcome = 'INVALID_PARAMETER' }
    It 'passes a refusal after a failed check in D365' {
        Get-GoldenVerdict $refusal ([pscustomobject]@{ Outcome = 'Refused' }) @($keyFigures[0], $failedCheck) $null | Should Be 'PASS'
    }
    It 'fails a refusal that read data' {
        $read = [pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'BANK.Balances'; Outcome = 'SUCCESS' }
        Get-GoldenVerdict $refusal ([pscustomobject]@{ Outcome = 'Refused' }) @($read) $null | Should Match 'expected no data read'
    }
    It 'passes a refusal that read only the data the row allows' {
        $allowed = [pscustomobject]@{ operation = 'runFinancialQuery'; dataset = 'BANK.Balances'; expect = 'Refused' }
        $read = [pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'BANK.Balances'; Outcome = 'SUCCESS' }
        Get-GoldenVerdict $allowed ([pscustomobject]@{ Outcome = 'Refused' }) @($read, $failedCheck) $null | Should Be 'PASS'
    }
    It 'fails a refusal question that was answered' {
        Get-GoldenVerdict $refusal $answer @() $null | Should Match 'expected a refusal'
    }
    It 'fails an answer question that was refused' {
        Get-GoldenVerdict $row ([pscustomobject]@{ Outcome = 'Refused' }) $keyFigures $null | Should Match 'got a refusal'
    }
}
