# Koppla på servern

Koden är klar. Det här tänder den: inloggning med Google och Apple, väggen, besökssiffrorna och Tuffies som följer med mellan dator och telefon. Allt görs från din egen telefon eller dator. Klistra aldrig in hemliga nycklar i en chatt.

## 1. Databasen

1. Skapa ett projekt på supabase.com. Region: Stockholm eller Frankfurt.
2. Öppna SQL Editor, klistra in hela `supabase/schema.sql` och tryck Run.
3. Under Authentication, URL Configuration:
   - Site URL: `https://rebelyouthz.github.io/tt-games/`
   - Redirect URLs: `https://rebelyouthz.github.io/tt-games/**`

## 2. Google

1. Google Cloud Console: skapa en OAuth client av typen Web application.
2. Authorized JavaScript origins: `https://rebelyouthz.github.io`
3. Authorized redirect URIs: adressen som står i Supabase under Authentication, Providers, Google. Den slutar på `/auth/v1/callback`.
4. Klistra in Client ID och Client Secret i Supabase, på samma ställe.

## 3. Apple (kan vänta)

Kräver ett betalt medlemskap i Apple Developer Program. Där skapas ett Services ID och en nyckel, som läggs in i Supabase under Providers, Apple. Apples hemlighet för webben går ut efter sex månader och måste då bytas, annars slutar knappen fungera.

## 4. Två värden till hemsidan

Från Supabase, Project Settings, API Keys: projektets URL och den publika nyckeln (`sb_publishable_…`). De är gjorda för att synas i webbläsaren. Skyddet ligger i databasens regler, som testas av `supabase/test.sh`.

```
NEXT_PUBLIC_SUPABASE_URL=https://….supabase.co
NEXT_PUBLIC_SUPABASE_KEY=sb_publishable_…
NEXT_PUBLIC_AUTH_PROVIDERS=google        # google,apple när Apple är klart
```

De ska finnas i `.env.local` när `npm run build:pages` körs. Nyckeln som heter `secret` eller `service_role` ska aldrig hit.

## 5. Gör dig till ägare

Logga in på hemsidan en gång. Kör sedan i SQL Editor, med din egen adress:

```sql
insert into owners select id from auth.users where email = 'du@example.com';
```

Öppna `/desk`. Där ser du hur många som kommit, hur många som gått med och vilka som ber om att få spela. Där släpper du in dem, och på väggen kan du ta ner lappar.

En byggd version läggs bakom låset så här:

```sql
insert into builds values ('zero-point', 'alpha', 'https://…');
```

Adressen visas bara för den som blivit insläppt. Den som fått adressen kan dela den, så själva spelsidan behöver ligga någonstans som inte är publik i övrigt.

Appar och demos är öppna för alla som har konto, utan att du släpper in dem en och en. De behöver bara en adress. Lägg filen någonstans där den går att ladda ner, till exempel som en release på GitHub, och kör:

```sql
insert into builds values ('spright', 'app', 'https://…');
insert into builds values ('waterdrop', 'demo', 'https://…');
```

Apparna heter `clipper`, `spright`, `gungvagen`, `skepnad`, `ai-detector` och `the-maker`. Saknas adressen säger sidan att appen är på väg och lägger den på besökarens lista.

## Brev och svar

Alla med konto kan skriva till dig från inboxen. Breven ligger på `/desk`, ett samtal per person, och där svarar du. Svaret landar i deras inbox. Bara du och den som skrev kan läsa det. På väggen kan du svara direkt under en lapp när du är inloggad; det svaret ser alla.
