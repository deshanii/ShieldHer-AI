# ShieldHer AI

ShieldHer AI is a digital safety companion designed for women in Sri Lanka and Pakistan. Users can check suspicious messages and screenshots, practise recognising warning signs, and prepare an incident report.

- **Message Scanner** analyses text, links, or screenshots with Google Gemini. Results are available in English, Sinhala, Tamil, and Urdu.
- **Practice and Action Plans** help users spot warning signs and choose safer next steps, including through a manual self-check when AI is unavailable.
- **Incident Timeline** organises dated entries and screenshots into a PDF generated on the user's device.
- **Support Directory** lists country-specific reporting contacts and offers an optional trusted-contact check-in email.

## Prerequisites

- **JDK 25** with `JAVA_HOME` pointing to the JDK installation.
- **Node.js** 22.22.3 or later in the 22.x line, 24.15.0 or later in the 24.x line, or 26+. Use **npm 11** for the frontend.
- **MySQL 8** running locally or reachable from the backend.
- **Google Gemini API key** for live AI analysis.

The backend includes the Maven Wrapper. Its first run and the frontend's first dependency install require internet access.

## Run locally

### 1. Create the database

Run this in a MySQL client using an account that can create databases:

```sql
CREATE DATABASE IF NOT EXISTS shieldher_ai CHARACTER SET utf8mb4;
```

Use a MySQL account with permission to create and update tables and to read and write data in that database. The backend creates or updates tables and loads the starter scenarios and support contacts on startup.

### 2. Configure and start the backend

From the repository root in PowerShell, set your values in the **same terminal** where you start the backend:

```powershell
cd Backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-25' # Replace if installed elsewhere
$env:DB_URL = 'jdbc:mysql://localhost:3306/shieldher_ai?connectionTimeZone=UTC'
$env:DB_USER = '<your-mysql-username>'
$env:DB_PASSWORD = '<your-mysql-password>'
$env:GEMINI_API_KEY = '<your-gemini-api-key>'
.\mvnw.cmd spring-boot:run
```

On macOS or Linux, set the same variables with `export NAME='value'`, then run `./mvnw spring-boot:run` from `Backend`.

If you run the backend from an IDE, add the variables to its backend run configuration. Use a Java 25-compatible IDE and select JDK 25 for the project and Maven runner.

### 3. Start the frontend

Open a second terminal at the repository root:

```sh
cd Frontend
npm ci
npm run dev
```

Open `http://localhost:4200`. The Angular dev server proxies `/api/**` to `http://127.0.0.1:8080`. If you change the backend port, update [Frontend/proxy.conf.json](Frontend/proxy.conf.json) to match.

## Backend environment variables

| Variable | Purpose | Default or example |
| --- | --- | --- |
| `DB_URL` | MySQL JDBC URL | `jdbc:mysql://localhost:3306/shieldher_ai?connectionTimeZone=UTC` |
| `DB_USER` | MySQL username | Set to your database account |
| `DB_PASSWORD` | MySQL password | Set to your database account's password |
| `GEMINI_API_KEY` | API key for text and screenshot analysis | Required for live AI scans |
| `GEMINI_MODEL` | Gemini model override | `gemini-3.5-flash-lite` |
| `PORT` | Backend HTTP port | `8080` |

The app reads these variables from the backend process environment. Keep API keys, database passwords, and SMTP credentials out of Git and frontend files.

### Optional trusted-contact email

Set these variables before starting the backend if you want to enable the check-in feature:

| Variable | Purpose | Default or example |
| --- | --- | --- |
| `SMTP_HOST` | SMTP server hostname | Provided by your email provider |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USERNAME` | SMTP login username | Provided by your email provider |
| `SMTP_PASSWORD` | SMTP password or app password | Provided by your email provider |
| `SMTP_AUTH` | Enable SMTP authentication | `true` |
| `SMTP_STARTTLS` | Require STARTTLS | `true` |
| `SMTP_FROM` | Sender address | A sender authorised by your SMTP provider |
| `CHECK_IN_ACCESS_CODE` | Code users enter to send a check-in | Set a secret of at least 16 characters |

## Quick verification

1. Open `http://localhost:8080/api/v1/scenarios` and confirm it returns scenario records.
2. In the frontend, attach a fictional chat screenshot, leave the text box empty, select a result language, and use **Review before sending** followed by **Send and analyze**.
3. If the result is **Unavailable**, check that the backend process has `GEMINI_API_KEY` and can reach Gemini. Restart the backend after changing its environment. **Check without AI** opens the manual fallback.
4. In **Incident report**, add an entry with a screenshot, choose **Add to timeline**, and download the PDF.

Confirmed scan screenshots are sent to Gemini. Incident report drafts stay in the browser tab and PDF export runs on the user's device.
