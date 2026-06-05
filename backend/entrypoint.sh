#!/bin/bash

echo "Esperando a PostgreSQL..."
while ! pg_isready -h "$DB_HOST" -p 5432 -U "$DB_USER"; do
  sleep 1
done
echo "PostgreSQL ha iniciado."

python manage.py makemigrations
python manage.py migrate
python manage.py runserver 0.0.0.0:8000