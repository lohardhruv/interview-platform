#!/bin/bash

# Quick setup script for demo
# Run this to set up Prisma and seed demo data

echo "🚀 Setting up Prisma for Demo..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL not set in .env file"
    echo ""
    echo "Please add to your .env file:"
    echo 'DATABASE_URL="postgresql://postgres:[PASSWORD]@[PROJECT].supabase.co:5432/postgres?schema=public"'
    echo ""
    echo "Get your connection string from:"
    echo "Supabase Dashboard → Settings → Database → Connection string"
    exit 1
fi

echo "✅ DATABASE_URL found"

# Generate Prisma Client
echo ""
echo "📦 Generating Prisma Client..."
npx prisma generate

# Pull existing schema (if database already has tables)
echo ""
echo "📥 Pulling existing schema from database..."
npx prisma db pull || echo "⚠️  Could not pull schema (database might be empty or connection issue)"

# Create migration (optional)
echo ""
read -p "Create migration? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📝 Creating migration..."
    npx prisma migrate dev --name init || echo "⚠️  Migration creation skipped"
fi

# Seed database
echo ""
echo "🌱 Seeding database with demo data..."
npm run prisma:seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "📊 View your data with: npm run prisma:studio"
echo "   This opens Prisma Studio at http://localhost:5555"



