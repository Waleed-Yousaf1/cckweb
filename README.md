# Django App

## Quickstart
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env: set SECRET_KEY and any DB settings

python manage.py migrate
# Optional: load sample data
# python manage.py loaddata fixtures/sample_data.json

# Run
python manage.py runserver