Get-ChildItem -Path "app\api" -Filter "route.ts" -Recurse | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $content = $content -replace 'import \{ getServerSession \} from "next-auth";', 'import { getServerSession } from "@/lib/get-session";'
    $content = $content -replace 'import \{ authOptions \} from "@/lib/auth";.*?\r?\n', ''
    $content = $content -replace 'getServerSession\(authOptions\)', 'getServerSession()'
    Set-Content $_.FullName -Value $content -NoNewline
}
Write-Host "Updated all API route files"
