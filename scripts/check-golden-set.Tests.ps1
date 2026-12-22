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
    It 'passes a refusal that read data first (FIN-76)' {
        $read = [pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'AP.OpenVendorInvoices'; Outcome = 'SUCCESS' }
        Get-GoldenVerdict $refusal ([pscustomobject]@{ Outcome = 'Refused' }) @($read, $failedCheck) $null | Should Be 'PASS'
    }
    It 'fails a refusal with more calls than allowed' {
        $capped = [pscustomobject]@{ operation = ''; dataset = ''; expect = 'Refused'; maxCalls = '1' }
        $read = [pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'AP.OpenVendorInvoices'; Outcome = 'SUCCESS' }
        Get-GoldenVerdict $capped ([pscustomobject]@{ Outcome = 'Refused' }) @($read, $read) $null | Should Match 'at most 1'
    }
    It 'fails a refusal question that was answered' {
        Get-GoldenVerdict $refusal $answer @() $null | Should Match 'expected a refusal'
    }
    It 'fails an answer question that was refused' {
        Get-GoldenVerdict $row ([pscustomobject]@{ Outcome = 'Refused' }) $keyFigures $null | Should Match 'got a refusal'
    }
}

Describe 'Test-ReportLink' {
    It 'accepts a Markdown link on the first line' {
        Test-ReportLink "`n[Open AP-Vendor.xlsx](https://contoso.sharepoint.com/:x:/g/r1)`nYour Excel report is saved." | Should Be $true
    }
    It 'accepts a bare https address on the first line' { Test-ReportLink 'Saved: https://contoso.sharepoint.com/:x:/g/r1' | Should Be $true }
    It 'rejects a link that comes later' { Test-ReportLink "Your report is saved.`n[Open](https://contoso.sharepoint.com/r1)" | Should Be $false }
    It 'rejects an answer without a link' { Test-ReportLink 'Your report is saved in your OneDrive.' | Should Be $false }
}

Describe 'Get-GoldenVerdict for other currencies and calls (FIN-76, FIN-78)' {
    $row = [pscustomobject]@{ operation = 'runFinancialQuery'; dataset = 'AP.OpenVendorInvoices'; expect = 'Answered'; maxCalls = '1' }
    $one = @([pscustomobject]@{ Operation = 'getUserContext'; Subject = '' },
        [pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'AP.OpenVendorInvoices'; Outcome = 'SUCCESS' })
    $cad = @([pscustomobject]@{ Code = 'CAD'; Amount = 50954.32 })
    $both = [pscustomobject]@{ Outcome = 'Answered'; AnswerText = 'USD 306,992.46 over 52 lines; also CAD 50,954.32 over 4 lines, not added.' }
    $usdOnly = [pscustomobject]@{ Outcome = 'Answered'; AnswerText = 'Overdue vendor invoices come to USD 306,992.46 over 52 lines.' }

    It 'passes an answer that names the other currency with its total' { Get-GoldenVerdict $row $both $one 306992.46 $cad | Should Be 'PASS' }
    It 'fails an answer that leaves the other currency out (EV-27)' { Get-GoldenVerdict $row $usdOnly $one 306992.46 $cad | Should Match 'leaves out CAD' }
    It 'fails an answer that names the currency without its total' {
        $noTotal = [pscustomobject]@{ Outcome = 'Answered'; AnswerText = 'USD 306,992.46; there are also CAD invoices.' }
        Get-GoldenVerdict $row $noTotal $one 306992.46 $cad | Should Match 'leaves out CAD'
    }
    It 'passes without other currencies to name' { Get-GoldenVerdict $row $usdOnly $one 306992.46 @() | Should Be 'PASS' }
    It 'fails more calls than allowed' {
        $two = $one + @([pscustomobject]@{ Operation = 'getOverdueVendorInvoices'; Subject = ''; Outcome = 'SUCCESS' })
        Get-GoldenVerdict $row $both $two 306992.46 $cad | Should Match '2 D365 calls, at most 1'
    }
}

Describe 'Get-GoldenVerdict for a saved report (FIN-73)' {
    $row = [pscustomobject]@{ operation = 'runFinancialQuery'; dataset = 'AP.OpenVendorInvoices'; expect = 'Saved' }
    $linked = [pscustomobject]@{ Outcome = 'Answered'; AnswerText = "[Open AP-Vendor.xlsx](https://contoso.sharepoint.com/r1)`n`nIt has 9 rows." }
    $saved = @([pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'AP.OpenVendorInvoices'; Outcome = 'SUCCESS' })

    It 'passes a successful call with the link first' { Get-GoldenVerdict $row $linked $saved $null | Should Be 'PASS' }
    It 'fails when the flow never reached D365' { Get-GoldenVerdict $row $linked @() $null | Should Match 'no tool call' }
    It 'fails when the report call failed' {
        $failed = @([pscustomobject]@{ Operation = 'runFinancialQuery'; Subject = 'AP.OpenVendorInvoices'; Outcome = 'INVALID_PARAMETER' })
        Get-GoldenVerdict $row $linked $failed $null | Should Match 'ended INVALID_PARAMETER'
    }
    It 'fails an answer without the link first' {
        $noLink = [pscustomobject]@{ Outcome = 'Answered'; AnswerText = 'Your Excel report is saved in your OneDrive.' }
        Get-GoldenVerdict $row $noLink $saved $null | Should Match 'file link'
    }
    It 'fails a refusal' {
        $refused = [pscustomobject]@{ Outcome = 'Refused'; AnswerText = 'The file was not saved.' }
        Get-GoldenVerdict $row $refused $saved $null | Should Match 'refusal'
    }
}
