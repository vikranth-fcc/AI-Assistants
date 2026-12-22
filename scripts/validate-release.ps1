<#
.SYNOPSIS
    Release validation for the Finance Agent (FIN-51): the checks that must pass before agent texts are pasted or a
    model build is promoted.

.DESCRIPTION
    Each check prints PASS, WARN, or FAIL; the script exits 1 when any check fails.
      1. Model source: the repository and the package store hold the same objects (sync-model.ps1 Check). Files that
         match -IgnoreModelPattern (default: HR objects, deployed from the HR worktree) are reported, not failed.
      2. Semantic catalogue: the generated class is current (build-semantic-catalog.py --check).
      3. .NET API and contract tests (dotnet test).
      4. Agent texts: the common block plus main.md against the instructions field, every Skill text against its limit.
      5. Skill descriptions (FIN-52): each starts with "Use only for:", has "Do not use for:", and names only Skills that exist.
      6. Documentation links and anchors.
      7. With -XppTests: the model's X++ tests (vstest) with the security role rows compared before and after the run.
    Dot-source the script to load its functions without running the checks (the Pester tests do).

.EXAMPLE
    .\scripts\validate-release.ps1
    .\scripts\validate-release.ps1 -XppTests
#>
[CmdletBinding()]
param(
    [switch]$XppTests,
    [string]$IgnoreModelPattern = '\\FCC_Hr',
    # The largest common block plus main text that the instructions field was seen to keep (2026-12-22: 9,877 kept whole after reload, FIN-52 cash balance route; the editor drops only blank-line and trailing line ends).
    [int]$ConfirmedInstructionChars = 9877,
    [int]$MaxInstructionChars = 10000,
    [int]$MaxSkillChars = 8000,
    [string]$TestFilter = 'FullyQualifiedName~FCC_Fin'
)

$root = Split-Path $PSScriptRoot -Parent
$texts = Join-Path $root '.github\docs\finance-agent\agent-texts'
$common = Join-Path $root '.github\docs\standards\agent-common-instructions.md'

# The text of the first ```text block of a Markdown file, with line ends counted as one character.
function Get-AgentText([string]$Path) {
    $content = [IO.File]::ReadAllText($Path) -replace "`r`n", "`n"
    $match = [regex]::Match($content, '(?s)```text\n(.*?)```')
    if (-not $match.Success) { throw "No text block in $Path." }
    return $match.Groups[1].Value
}

# Common block and main text as pasted: separated by one empty line.
function Get-InstructionLength([string]$CommonPath, [string]$MainPath) {
    return (Get-AgentText $CommonPath).Length + 2 + (Get-AgentText $MainPath).Length
}

# PASS up to the confirmed length, WARN above it up to the maximum, FAIL beyond.
function Get-LengthState([int]$Length, [int]$Confirmed, [int]$Maximum) {
    if ($Length -gt $Maximum) { return 'FAIL' }
    if ($Length -gt $Confirmed) { return 'WARN' }
    return 'PASS'
}

# Skill descriptions ("When will this be used") as written in the setup documents.
function Get-SkillDescriptions([string[]]$Paths) {
    foreach ($path in $Paths) {
        $content = [IO.File]::ReadAllText($path)
        foreach ($match in [regex]::Matches($content, '(?:When will this be used"\)|based on description): "([^"]+)"')) {
            $match.Groups[1].Value
        }
    }
}

# Problems of one description: the two parts, and Skill names (word-word) in the exclusions that do not exist.
function Get-DescriptionProblems([string]$Description, [string[]]$Skills) {
    if (-not $Description.StartsWith('Use only for: ')) { 'does not start with "Use only for:"' }
    $index = $Description.IndexOf(' Do not use for: ')
    if ($index -lt 0) { 'has no "Do not use for:"'; return }
    foreach ($name in [regex]::Matches($Description.Substring($index), '\b[a-z]+(?:-[a-z]+)+\b') | ForEach-Object Value) {
        if ($Skills -notcontains $name) { "names the unknown Skill $name" }
    }
}

if ($MyInvocation.InvocationName -eq '.') { return }

$results = [Collections.Generic.List[object]]::new()
function Add-Result([string]$Check, [string]$State, [string]$Detail) {
    $results.Add([pscustomobject]@{ Check = $Check; State = $State; Detail = $Detail })
    Write-Host ('{0,-5} {1}: {2}' -f $State, $Check, $Detail)
}

# 1. Model source
$sync = & powershell -NoProfile -File (Join-Path $PSScriptRoot 'sync-model.ps1') Check 2>&1 | Out-String
$different = @($sync -split "`r?`n" | Where-Object { $_ -match '^(Different|OnlyIn\w+)\s+(\S+)' } | ForEach-Object { $Matches[2] })
$blocking = @($different | Where-Object { $_ -notmatch $IgnoreModelPattern })
if ($blocking.Count) { Add-Result 'Model source' 'FAIL' ("differs: " + ($blocking -join ', ')) }
elseif ($different.Count) { Add-Result 'Model source' 'WARN' ("only ignored files differ: " + ($different -join ', ')) }
else { Add-Result 'Model source' 'PASS' ($sync.Trim()) }

# 2. Semantic catalogue
$catalog = & python (Join-Path $PSScriptRoot 'build-semantic-catalog.py') --check 2>&1 | Out-String
Add-Result 'Semantic catalogue' ($(if ($LASTEXITCODE -eq 0) { 'PASS' } else { 'FAIL' })) $catalog.Trim()

# 3. .NET tests
$dotnet = & dotnet test (Join-Path $root 'finance-agent\api\tests\FinanceAgent.Tests') 2>&1 | Out-String
$summary = ($dotnet -split "`r?`n" | Where-Object { $_ -match '(Passed|Failed)!' } | Select-Object -Last 1)
Add-Result '.NET tests' ($(if ($LASTEXITCODE -eq 0) { 'PASS' } else { 'FAIL' })) ("$summary".Trim())

# 4. Agent texts
$instructions = Get-InstructionLength $common (Join-Path $texts 'main.md')
Add-Result 'Instructions field' (Get-LengthState $instructions $ConfirmedInstructionChars $MaxInstructionChars) `
    "$instructions characters (common block + main; confirmed kept: $ConfirmedInstructionChars; maximum: $MaxInstructionChars)"
foreach ($file in Get-ChildItem $texts -Filter *.md | Where-Object Name -ne 'main.md') {
    $length = (Get-AgentText $file.FullName).Length
    Add-Result "Skill $($file.BaseName)" (Get-LengthState $length $MaxSkillChars $MaxSkillChars) "$length characters"
}

# 5. Skill descriptions
$skills = @(Get-ChildItem $texts -Filter *.md | Where-Object Name -ne 'main.md' | ForEach-Object BaseName)
$setup = Join-Path $root '.github\docs\finance-agent\instructions.md'
$descriptions = @(Get-SkillDescriptions @($setup, (Join-Path $texts 'exchange-rates.md')))
$problems = @(foreach ($description in $descriptions) {
    Get-DescriptionProblems $description $skills | ForEach-Object { "'$($description.Substring(0, [Math]::Min(40, $description.Length)))...': $_" }
})
if ($descriptions.Count -lt $skills.Count) { $problems += "$($descriptions.Count) descriptions for $($skills.Count) Skills" }
Add-Result 'Skill descriptions' ($(if ($problems.Count) { 'FAIL' } else { 'PASS' })) `
    ($(if ($problems.Count) { $problems -join '; ' } else { "$($descriptions.Count) descriptions, each with use-only and do-not-use parts" }))

# 6. Documentation links
$links = & python (Join-Path $root '.claude\hooks\docs_sync_check.py') links 2>&1 | Out-String
Add-Result 'Documentation links' ($(if ($LASTEXITCODE -eq 0) { 'PASS' } else { 'FAIL' })) $links.Trim()

# 7. X++ tests, with the role rows compared before and after (a test run once removed Admin's roles, FIN-70)
if ($XppTests) {
    $store = 'K', 'J', 'C' | ForEach-Object { "${_}:\AosService\PackagesLocalDirectory" } | Where-Object { Test-Path $_ } | Select-Object -First 1
    $dll = "$store\FCC_KFASCustomization\bin\Dynamics.AX.FCC_KFASCustomization.dll"
    $vs = Get-ChildItem 'C:\Program Files\Microsoft Visual Studio' -Recurse -Filter vstest.console.exe -ErrorAction SilentlyContinue | Select-Object -First 1
    $adapter = Get-ChildItem 'C:\Program Files\Microsoft Visual Studio' -Recurse -Filter 'Microsoft.Dynamics.TestTools.*TestAdapter.dll' -ErrorAction SilentlyContinue | Select-Object -First 1
    $roleSql = "SET NOCOUNT ON; SELECT CAST(COUNT(*) AS varchar) + '/' + CAST((SELECT COUNT(*) FROM SECURITYUSERROLE r JOIN SECURITYROLE s ON s.RECID=r.SECURITYROLE WHERE r.USER_='Admin' AND s.AOTNAME='-SYSADMIN-' AND r.PARTITION=5637144576) AS varchar) FROM SECURITYUSERROLE WHERE PARTITION=5637144576"
    if (-not $vs -or -not $adapter -or -not (Test-Path $dll)) {
        Add-Result 'X++ tests' 'FAIL' 'vstest, the D365 test adapter, or the model assembly was not found'
    }
    else {
        $before = (sqlcmd -S . -E -d AxDB -h -1 -Q $roleSql | Out-String).Trim()
        $xpp = & $vs.FullName $dll "/TestAdapterPath:$($adapter.DirectoryName)" "/TestCaseFilter:$TestFilter" 2>&1 | Out-String
        $exit = $LASTEXITCODE
        $after = (sqlcmd -S . -E -d AxDB -h -1 -Q $roleSql | Out-String).Trim()
        $counts = ($xpp -split "`r?`n" | Where-Object { $_ -match '^\s*(Total tests|Passed|Failed):' } | ForEach-Object { $_.Trim() }) -join ', '
        Add-Result 'X++ tests' ($(if ($exit -eq 0) { 'PASS' } else { 'FAIL' })) $counts
        Add-Result 'Role rows' ($(if ($before -eq $after) { 'PASS' } else { 'FAIL' })) "before $before, after $after (rows / Admin System administrator)"
    }
}

$failed = @($results | Where-Object State -eq 'FAIL').Count
Write-Host ("`n{0} checks: {1} failed, {2} warnings." -f $results.Count, $failed, @($results | Where-Object State -eq 'WARN').Count)
exit ([int]($failed -gt 0))
