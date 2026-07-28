$ErrorActionPreference = 'Stop'

function Assert-True([bool]$Condition, [string]$Message) {
  if (-not $Condition) { throw "FAILED: $Message" }
}

function Sample-Uniform([int]$Max, [int]$Count) {
  return 1..$Max | Get-Random -Count $Count | Sort-Object
}

$cases = @(
  @{ Name = 'SSQ front'; Max = 33; Count = 6 },
  @{ Name = 'SSQ back'; Max = 16; Count = 1 },
  @{ Name = 'DLT front'; Max = 35; Count = 5 },
  @{ Name = 'DLT back'; Max = 12; Count = 2 }
)

foreach ($case in $cases) {
  1..500 | ForEach-Object {
    $values = @(Sample-Uniform $case.Max $case.Count)
    Assert-True ($values.Count -eq $case.Count) "$($case.Name) count"
    Assert-True ((@($values | Select-Object -Unique)).Count -eq $case.Count) "$($case.Name) unique"
    Assert-True (($values | Measure-Object -Minimum).Minimum -ge 1) "$($case.Name) minimum"
    Assert-True (($values | Measure-Object -Maximum).Maximum -le $case.Max) "$($case.Name) maximum"
  }
}

Write-Output 'Lottery invariant tests passed: 2,000 generated areas checked.'
