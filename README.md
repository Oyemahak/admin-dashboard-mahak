# admin-dashboard-mahak
Node.js Express Admin Dashboard with MongoDB for Skills and Contact Management

## Settings

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection |
| `CONTACT_EMAIL`, `CONTACT_PASS` | Email notifications |
| `ADMIN_PASSWORD` | Login for the dashboard and every `/admin` page. Without it these pages stay closed |
| `ADMIN_USER` | Optional login name, `admin` by default |

The public API (`GET /api/skills`, `POST /api/contact`) needs no login.