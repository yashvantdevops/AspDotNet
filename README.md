# ASP.NET 10 + MSSQL Todo Application

A full-stack .NET 10 web application with a single-page frontend and MSSQL database, running in Docker containers.

## Features

- **Backend**: ASP.NET Core 10 minimal hosting model with EF Core
- **Frontend**: Single-page HTML/JS todo app
- **Database**: Azure SQL Edge (MSSQL-compatible) in Docker
- **Deployment**: Docker Compose for local development
- **API**: RESTful endpoints for CRUD operations
- **Credentials**: Centralized `.env` file for database configuration

---

## Quick Start

### Prerequisites

- Docker Desktop (Windows, macOS, Linux)
- PowerShell or bash terminal

### 1. Start Services

```powershell
docker compose -f .\compose.yaml up -d --build
```

This will:
- Build the .NET 10 web app image
- Pull and start the MSSQL container
- Create the `TodoDb` database and seed sample todos
- Listen on `http://localhost` (port 80)

### 2. Verify Services Are Running

```powershell
docker compose -f .\compose.yaml ps
```

Expected output:
```
NAME               IMAGE                                    STATUS                        PORTS
aspnet-mssql_db    mcr.microsoft.com/azure-sql-edge:1.0.4  Up About a minute (healthy)   0.0.0.0:1433->1433/tcp
aspnet-mssql_web   aspnet-mssql_web:1.0                    Up About a minute             0.0.0.0:80->80/tcp
```

### 3. Access the Application

**Frontend**: Open your browser to `http://localhost/todo.html`

**API**: `http://localhost/api/todos`

---

## Environment Configuration

All database credentials are stored in `.env` at the project root:

```env
MSSQL_HOST=db
MSSQL_PORT=1433
MSSQL_USER=sa
MSSQL_PASSWORD=example_123
MSSQL_DB=TodoDb
```

These values are:
- Loaded by `compose.yaml` via `env_file: ./.env`
- Used by the `db` service to configure SQL Server
- Used by the `web` service to build the connection string

**To change credentials**: Edit `.env` and run `docker compose up -d` (services will restart with new values).

---

## Accessing the MSSQL Database

### Option 1: Non-Interactive SQL Query (Recommended for Quick Checks)

Run SQL commands directly from your host:

#### List all databases
```powershell
docker exec -i aspnet-mssql_db /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "example_123" -Q "SELECT name FROM sys.databases;"
```

Expected output:
```
name
------
master
tempdb
model
msdb
TodoDb
```

#### Query the Todos table
```powershell
docker exec -i aspnet-mssql_db /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "example_123" -Q "SELECT Id, Title, IsDone FROM TodoDb.dbo.Todos;"
```

Expected output:
```
Id          Title                           IsDone
----------- ------------------------------- ------
          1 Buy milk                                0
          2 Write unit tests                       0
          3 Call Alice                             1
```

#### Insert a new todo
```powershell
docker exec -i aspnet-mssql_db /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "example_123" -Q "USE TodoDb; INSERT INTO Todos (Title, IsDone) VALUES ('Learn Docker', 0);"
```

#### Update a todo (mark as done)
```powershell
docker exec -i aspnet-mssql_db /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "example_123" -Q "USE TodoDb; UPDATE Todos SET IsDone=1 WHERE Id=1;"
```

#### Delete a todo
```powershell
docker exec -i aspnet-mssql_db /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "example_123" -Q "USE TodoDb; DELETE FROM Todos WHERE Id=1;"
```

### Option 2: Interactive Shell Inside Container

Start an interactive bash session in the DB container:

```powershell
docker exec -it aspnet-mssql_db bash
```

Once inside (you'll see `mssql@xxxxx:/$`), run:

```bash
/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P 'example_123'
```

You'll see the `1>` prompt. Now type SQL commands:

```sql
-- List databases
1> SELECT name FROM sys.databases;
2> GO

-- Switch to TodoDb
1> USE TodoDb;
2> GO

-- View all todos
1> SELECT Id, Title, IsDone FROM dbo.Todos;
2> GO

-- Insert a new todo
1> INSERT INTO Todos (Title, IsDone) VALUES ('From sqlcmd', 0);
2> GO

-- Update a todo
1> UPDATE Todos SET IsDone=1 WHERE Id=1;
2> GO

-- Delete a todo
1> DELETE FROM Todos WHERE Id=1;
2> GO

-- View table schema
1> EXEC sp_help 'Todos';
2> GO

-- Exit sqlcmd
1> QUIT
```

**Tips**:
- Type `1>` is the prompt — you type after it
- Type `2>` means you're continuing a multi-line statement
- Always end with `GO` to execute
- Type `QUIT` or `EXIT` to leave `sqlcmd`

### Option 3: Connect from GUI (Azure Data Studio / SSMS)

Download [Azure Data Studio](https://learn.microsoft.com/en-us/azure-data-studio/) (free, lightweight, cross-platform) or SQL Server Management Studio (Windows only).

**Connection Details**:
- **Server**: `localhost,1433`
- **Authentication**: SQL Server Authentication
- **Login**: `sa`
- **Password**: `example_123`
- **Database**: `TodoDb` (optional, select after connecting)

Once connected:
- Browse databases, tables, and schemas in the Explorer
- Write and run SQL queries in the Editor
- View and modify data in a table viewer
- Create backups, manage indexes, etc.

---

## API Documentation

The backend serves a RESTful API on `/api/todos`.

### Endpoints

#### GET /api/todos
Fetch all todos.

```powershell
(Invoke-WebRequest -Uri "http://localhost/api/todos" -UseBasicParsing).Content
```

Response:
```json
[
  {"id":1,"title":"Buy milk","isDone":false},
  {"id":2,"title":"Write unit tests","isDone":false},
  {"id":3,"title":"Call Alice","isDone":true}
]
```

#### POST /api/todos
Create a new todo.

```powershell
$body = @{title="New todo"; isDone=$false} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost/api/todos" `
  -Method Post `
  -ContentType "application/json" `
  -Body $body `
  -UseBasicParsing | Select-Object -ExpandProperty Content
```

Response:
```json
{"id":4,"title":"New todo","isDone":false}
```

#### PUT /api/todos/{id}
Update a todo.

```powershell
$body = @{id=1; title="Buy milk"; isDone=$true} | ConvertTo-Json
Invoke-WebRequest -Uri "http://localhost/api/todos/1" `
  -Method Put `
  -ContentType "application/json" `
  -Body $body `
  -UseBasicParsing | Select-Object -ExpandProperty Content
```

#### DELETE /api/todos/{id}
Delete a todo.

```powershell
Invoke-WebRequest -Uri "http://localhost/api/todos/1" `
  -Method Delete `
  -UseBasicParsing | Select-Object -ExpandProperty Content
```

---

## Project Structure

```
aspnet-mssql/
├── compose.yaml               # Docker Compose configuration
├── .env                       # Database credentials (do not commit)
├── .gitignore                 # Git ignore rules
├── README.md                  # This file
└── app/
    └── aspnetapp/
        ├── aspnetapp.csproj
        ├── Program.cs               # Minimal hosting, API routes
        ├── Dockerfile               # Multi-stage build for .NET 10
        ├── appsettings.json         # Logging & configuration
        ├── appsettings.Development.json
        ├── Data/
        │   ├── AppDbContext.cs      # EF Core DbContext
        │   └── DbInitializer.cs     # Seed sample data
        ├── Controllers/
        │   └── HomeController.cs    # Redirect to /todo.html
        └── wwwroot/
            ├── todo.html            # Frontend UI (single page)
            ├── css/
            │   └── site.css         # Styling
            └── js/
                └── todo.js          # Frontend API client
```

---

## Database Schema

### Todos Table

```sql
CREATE TABLE [Todos] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(max) NOT NULL,
    [IsDone] bit NOT NULL,
    CONSTRAINT [PK_Todos] PRIMARY KEY ([Id])
);
```

**Columns**:
- `Id` (int, Primary Key): Auto-incrementing todo ID
- `Title` (nvarchar(max)): Todo text
- `IsDone` (bit): 0 = not done, 1 = done

---

## Development Workflow

### View Logs

**All services**:
```powershell
docker compose -f .\compose.yaml logs -f
```

**Web service only**:
```powershell
docker compose -f .\compose.yaml logs -f web
```

**Database only**:
```powershell
docker compose -f .\compose.yaml logs -f db
```

### Stop Services

```powershell
docker compose -f .\compose.yaml down
```

### Stop and Remove All Data

```powershell
docker compose -f .\compose.yaml down -v
```

(This deletes volumes, so the database will be recreated fresh on next startup.)

### Rebuild Images

```powershell
docker compose -f .\compose.yaml up -d --build
```

---

## Troubleshooting

### "Connection refused" or "Unable to connect to host"

**Cause**: Docker container or service not running.

**Fix**:
```powershell
docker compose -f .\compose.yaml logs web --tail 50
docker compose -f .\compose.yaml logs db --tail 50
```

Check for errors. Restart if needed:
```powershell
docker compose -f .\compose.yaml down
docker compose -f .\compose.yaml up -d --build
```

### "Database 'TodoDb' does not exist" or "Access denied"

**Cause**: MSSQL not fully initialized or credentials mismatch.

**Fix**: Wait 10–20 seconds for the database to initialize, then retry. Check that `.env` credentials match:

```powershell
docker exec aspnet-mssql_db printenv | grep SA_PASSWORD
```

Should output: `SA_PASSWORD=example_123` (or your custom value).

### Frontend shows but API returns empty or errors

**Cause**: Backend not connected to database or API not listening.

**Fix**:
```powershell
docker compose -f .\compose.yaml logs web --tail 100 | Select-String -Pattern "error|listening"
```

Restart the web container:
```powershell
docker compose -f .\compose.yaml restart web
```

Then try the API again:
```powershell
(Invoke-WebRequest -Uri "http://localhost/api/todos" -UseBasicParsing).Content
```

### "sqlcmd: command not found"

**Cause**: Running `sqlcmd` outside the container without the full path, or bash command parser confusion.

**Fix**: 
- Use the full Docker path shown in the examples above
- If inside an interactive shell, type `1>` as the prompt for SQL commands
- For GUI access, use Azure Data Studio (free download)

---

## Quick Reference: Common Commands

```powershell
# Start services
docker compose -f .\compose.yaml up -d --build

# Stop services
docker compose -f .\compose.yaml down

# View logs
docker compose -f .\compose.yaml logs -f web

# Query database (list all todos)
docker exec -i aspnet-mssql_db /opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "example_123" -Q "SELECT * FROM TodoDb.dbo.Todos;"

# Access frontend
http://localhost/todo.html

# Get API response
(Invoke-WebRequest -Uri "http://localhost/api/todos" -UseBasicParsing).Content
```

---

## Security & Production Notes

- **Credentials**: Move `.env` to a secrets manager (Azure Key Vault, AWS Secrets Manager, etc.). Never commit `.env` to version control.
- **Database Migrations**: Replace `EnsureCreated()` in `Program.cs` with EF Core migrations for version control and rollback support.
- **HTTPS**: Add SSL certificates and enable HTTPS on port 443.
- **Database**: Use a managed SQL Server instance (Azure SQL Database, AWS RDS) in production.
- **Authentication**: Add user authentication (OAuth, JWT, etc.).
- **Image Registry**: Push the built Docker image to a registry (Docker Hub, Azure Container Registry, etc.).

---

**Version**: 1.0  
**Last Updated**: December 2, 2025
