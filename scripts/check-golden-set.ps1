<#
.SYNOPSIS
    Scores a golden-set run of the Finance Agent against the D365 request log (FIN-56, FIN-51).

.DESCRIPTION
    Ask each question of finance-agent/assistant-tests/golden-set.csv in the Finance Assistant window in D365
    (the window writes the question and the answer as a ChatTurn line), then run this script with the time the
    run started. For each question it checks, without asking a model:
      - routing: the tool call logged while the question ran has the expected operation and dataset;
        a row that expects Refused needs a refusal and no data read except its own operation and dataset;
      - grounding: when the row has reference SQL, a number in the answer equals the value D365 holds
        (to the cent, or to the whole unit when the answer rounds);
      - other currencies (column otherCurrencySql, FIN-76): every currency the SQL returns (code and total, one row
        each) is named in the answer with its total, so a total that leaves a currency out without saying so fails (EV-27);
      - tool calls (column maxCalls, FIN-78): no more D365 calls than that, getUserContext not counted;
      - saved reports (expect Saved, FIN-73): the report's D365 call succeeded and the answer starts with the
        file link (FIN-72), so a failed "Save finance report" flow or an answer without its link fails.
    Start a new chat for each question (test_access_matrix.py does): in one chat the agent may answer from an
    earlier reply without calling D365. Run it alone: tool calls are matched to a question by time, not by user, because the agent calls D365 as
    the connection identity. Reads AxDB with the Windows account (DEV only).

.EXAMPLE
    .\scripts\check-golden-set.ps1 -Since '2026-12-22 10:00'
#>
param(
    [datetime]$Since,
    [datetime]$AsOf = (Get-Date).Date,
    [string]$Company = 'usmf',
    [string]$Server = '.',
    [string]$Database = 'AxDB',
    [string]$Path = (Join-Path (Split-Path $PSScriptRoot -Parent) 'finance-agent\assistant-tests\golden-set.csv')
)

# Numbers written in an answer, with thousands separators removed.
function Get-AnswerNumbers([string]$Text) {
    if (-not $Text) { return @() }
    $found = [regex]::Matches($Text, '-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?')
    return @($found | ForEach-Object { [decimal]($_.Value -replace ',', '') })
}

# True when the answer holds the reference: to the cent, or rounded to the whole unit.
function Test-Grounded([string]$Answer, [decimal]$Reference) {
    foreach ($n in Get-AnswerNumbers $Answer) {
        if ([math]::Abs($n - $Reference) -le 0.01) { return $true }
        if ($n -eq [math]::Round($Reference, 0, [MidpointRounding]::AwayFromZero)) { return $true }
    }
    return $false
}

# True when the first line of the answer holds a link to the file: a Markdown link or a bare https address
# (both are clickable in the D365 window and in Teams).
function Test-ReportLink([string]$Answer) {
    if (-not $Answer) { return $false }
    $first = @($Answer -split '\r?\n' | Where-Object { $_.Trim() })[0]
    return [bool]($first -match '\[[^\]]+\]\(https://[^)\s]+\)|https://\S+')
}

# The verdict of one golden question: PASS or FAIL with the reason.
#   $Turn: the ChatTurn line (Outcome, AnswerText) or $null; $Tools: the tool lines (Operation, Subject, Outcome) of
#   that turn; $Reference: the D365 value or $null. A row that expects Refused passes when the answer is a refusal
#   and no tool call returned data other than the row's operation and dataset (a failed check in D365 is allowed).
#   A row that expects Saved also needs a successful call of its dataset and the file link on the answer's first line.
# The other currencies an answer leaves out: each $Others entry (Code, Amount) needs its code and its total in the answer.
function Get-MissingCurrencies([string]$Answer, $Others) {
    foreach ($other in @($Others)) {
        if (-not $other) { continue }
        $named = $Answer -and $Answer -match ('\b' + [regex]::Escape($other.Code) + '\b')
        if (-not $named -or -not (Test-Grounded $Answer $other.Amount)) { "$($other.Code) $($other.Amount)" }
    }
}

#   $Others: the other currencies the answer must name (FIN-76); empty when the row has no otherCurrencySql.
function Get-GoldenVerdict($Row, $Turn, $Tools, $Reference, $Others = @()) {
    if (-not $Turn) { return 'FAIL: question not found in the log' }
    if ($Turn.Outcome -in 'NoReply', 'Timeout', 'Error', 'SignIn') { return "FAIL: turn ended $($Turn.Outcome)" }
    $calls = @($Tools | Where-Object { $_.Operation -ne 'getUserContext' })
    if ($Row.expect -eq 'Refused') {
        if ($Turn.Outcome -ne 'Refused') { return "FAIL: expected a refusal, got $($Turn.Outcome)" }
        $read = @($calls | Where-Object { $_.Outcome -eq 'SUCCESS' -and -not ($Row.operation -and $_.Operation -eq $Row.operation -and
            (-not $Row.dataset -or $_.Subject -eq $Row.dataset)) })
        if ($read.Count) { return "FAIL: expected no data read, got $($read[0].Operation) $($read[0].Subject)".TrimEnd() }
        return 'PASS'
    }
    if ($Turn.Outcome -eq 'Refused') { return 'FAIL: expected an answer, got a refusal' }
    $match = @($calls | Where-Object { $_.Operation -eq $Row.operation -and (-not $Row.dataset -or $_.Subject -eq $Row.dataset) })
    if (-not $match.Count) {
        $got = ($calls | ForEach-Object { "$($_.Operation) $($_.Subject)".Trim() }) -join ', '
        return "FAIL: expected $($Row.operation) $($Row.dataset)".TrimEnd() + ", got " + $(if ($got) { $got } else { 'no tool call' })
    }
    if ($Row.expect -eq 'Saved') {
        if (-not @($match | Where-Object { $_.Outcome -eq 'SUCCESS' }).Count) { return "FAIL: the report call ended $($match[0].Outcome)" }
        if (-not (Test-ReportLink $Turn.AnswerText)) { return 'FAIL: the answer does not start with the file link' }
    }
    if ($null -ne $Reference -and -not (Test-Grounded $Turn.AnswerText $Reference)) {
        return "FAIL: answer does not hold the D365 value $Reference"
    }
    $missing = @(Get-MissingCurrencies $Turn.AnswerText $Others)
    if ($missing.Count) { return "FAIL: answer leaves out " + ($missing -join ', ') }
    if ($Row.maxCalls -and $calls.Count -gt [int]$Row.maxCalls) { return "FAIL: $($calls.Count) D365 calls, at most $($Row.maxCalls)" }
    return 'PASS'
}

if ($MyInvocation.InvocationName -eq '.') { return }
if (-not $Since) { throw 'Give -Since: the time the golden run started (local time).' }

function Invoke-Json([string]$Sql) {
    $text = (sqlcmd -S $Server -E -d $Database -h -1 -y 8000 -Q "SET NOCOUNT ON; $Sql" | Out-String).Trim()
    if (-not $text) { return @() }
    return @($text | ConvertFrom-Json | ForEach-Object { $_ })
}

$sinceUtc = $Since.ToUniversalTime().ToString('yyyy-MM-dd HH:mm:ss')
$results = foreach ($row in Import-Csv $Path) {
    $question = $row.question -replace "'", "''"
    $turn = Invoke-Json ("SELECT TOP 1 CONVERT(varchar(23), CREATEDDATETIME, 121) AS Created, DURATIONMS AS DurationMs, " +
        "OUTCOME AS Outcome, ANSWERTEXT AS AnswerText FROM FCC_AGENTAUDITLOG WHERE AGENT = 'Finance' AND OPERATION = 'ChatTurn' " +
        "AND CREATEDDATETIME >= '$sinceUtc' AND QUESTIONTEXT = N'$question' ORDER BY RECID DESC FOR JSON PATH") | Select-Object -First 1
    $tools = @()
    if ($turn) {
        $tools = Invoke-Json ("SELECT OPERATION AS Operation, SUBJECT AS Subject, OUTCOME AS Outcome FROM FCC_AGENTAUDITLOG WHERE AGENT = 'Finance' " +
            "AND OPERATION NOT IN ('ChatTurn', 'Feedback') AND CREATEDDATETIME BETWEEN " +
            "DATEADD(ms, -$([int]$turn.DurationMs) - 2000, '$($turn.Created)') AND '$($turn.Created)' FOR JSON PATH")
    }
    $reference = $null
    if ($row.referenceSql) {
        $sql = $row.referenceSql.Replace('{company}', $Company).Replace('{asOf}', $AsOf.ToString('yyyy-MM-dd'))
        $value = (sqlcmd -S $Server -E -d $Database -h -1 -W -Q "SET NOCOUNT ON; $sql" | Out-String).Trim()
        if ($value -and $value -ne 'NULL') { $reference = [decimal]$value }
    }
    # One line per other currency: code, a space, the total (FIN-76).
    $others = @()
    if ($row.otherCurrencySql) {
        $sql = $row.otherCurrencySql.Replace('{company}', $Company).Replace('{asOf}', $AsOf.ToString('yyyy-MM-dd'))
        $others = @(sqlcmd -S $Server -E -d $Database -h -1 -W -Q "SET NOCOUNT ON; $sql" | Where-Object { $_ -match '^\S+ -?[\d.]+$' } |
            ForEach-Object { $code, $amount = $_ -split ' '; [pscustomobject]@{ Code = $code; Amount = [decimal]$amount } })
    }
    [pscustomobject]@{ Id = $row.id; Verdict = Get-GoldenVerdict $row $turn $tools $reference $others; Question = $row.question }
}

$results | Format-Table -AutoSize -Wrap
$failed = @($results | Where-Object { $_.Verdict -ne 'PASS' }).Count
"{0} of {1} passed" -f ($results.Count - $failed), $results.Count
exit $(if ($failed) { 1 } else { 0 })
