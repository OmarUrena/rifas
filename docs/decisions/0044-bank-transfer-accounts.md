# ADR 0044 · Cuentas para transferencias

Se amplía el flujo de compra de M2/M3. PostgreSQL sigue siendo la fuente de
cuentas publicadas y del identificador que se vincula al reporte de pago.
El formulario recibe el número de cuenta y la cédula como texto para preservar
ceros iniciales. El campo de cédula admite nulo para cuentas anteriores y DEMO.
La web muestra las cuentas durante la vigencia del cupo y reutiliza el mismo
listado en la selección de la cuenta a la que se transfirió.

La API publica la cédula completa que el titular haya autorizado a compartir
para recibir transferencias. El endpoint de cuentas es de lectura pública y
responde sin caché. El propietario autorizó versionar las tres cuentas de
transferencia en [el archivo de carga](../../infra/config/bank-accounts.json).
Las credenciales de administración se introducen al momento de ejecutar el
alta. Las migraciones y el seed DEMO carecen de datos bancarios reales.

## Publicación

1. Aplicar la migración `20261224140000_bank_transfer_accounts` mediante el
   historial existente de Supabase. Publicar las versiones compatibles de API
   y web cuando el propietario autorice el despliegue.
2. Revisar las cuentas autorizadas en `infra/config/bank-accounts.json` con los
   campos del [contrato de alta](../CONTRATO_API.md#post-adminbank-accounts).
3. Enviar los registros a la API con un token de usuario OWNER con MFA reciente.
   El endpoint devuelve solo el identificador. Una solicitud repetida con los
   mismos datos devuelve el mismo identificador.

```powershell
$sorteosApiV1 = Read-Host 'URL de la API del entorno autorizado, terminada en /api/v1'
$sorteosOwnerSecret = Read-Host 'Token de acceso de OWNER con MFA reciente' -AsSecureString
$sorteosOwnerCredential = [PSCredential]::new('OWNER', $sorteosOwnerSecret)
$sorteosAuth = @{ Authorization = 'Bearer ' + $sorteosOwnerCredential.GetNetworkCredential().Password }
try {
    $sorteosAccounts = Get-Content -Raw -Encoding UTF8 infra/config/bank-accounts.json | ConvertFrom-Json
    foreach ($sorteosAccount in $sorteosAccounts) {
        $sorteosBody = [Text.Encoding]::UTF8.GetBytes(($sorteosAccount | ConvertTo-Json -Compress))
        Invoke-RestMethod -Uri "$sorteosApiV1/admin/bank-accounts" -Method Post -Headers $sorteosAuth `
            -ContentType 'application/json; charset=utf-8' -Body $sorteosBody -ErrorAction Stop
    }
} finally {
    Remove-Variable sorteosAuth, sorteosOwnerCredential, sorteosOwnerSecret, sorteosAccounts, sorteosAccount, sorteosBody `
        -ErrorAction SilentlyContinue
}
```

Verificar el listado en el formulario de compra. El alta registra el UUID de la
cuenta, el actor y la solicitud en auditoría. El registro de auditoría excluye
el número de cuenta, el titular y la cédula.

## Recuperación

En un entorno sin cédulas configuradas, revertir primero la API y ejecutar
`infra/recovery/bank-transfer-accounts-down-unused.sql` en una transacción.
Reparar la versión con el CLI de Supabase sobre la misma base. Con cuentas
configuradas, corregir hacia adelante y conservar los UUID y el historial de
pagos. Para retirar una cuenta de transferencias, desactivarla mediante una
intervención operativa autorizada, conciliando primero las transferencias en
curso.

## Logotipos

Se sirven localmente y el nombre del banco permanece como texto. Las marcas
identifican a las entidades receptoras de transferencias.

- Asociación Cibao. [Visa Cashback](https://cashback.visa.com.do/cibao/registrate).
- BHD. [Banca en línea de BHD](https://ib.bhd.com.do/wps/portal).
- Banreservas. [MIO Banreservas](https://www.mio.com.do/descarga).
