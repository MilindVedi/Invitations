-- On its own: PostgreSQL cannot use a new enum value in the transaction that
-- adds it, and the next migration's CHECK constraint uses it.
ALTER TYPE "UserStatus" ADD VALUE 'DELETED';
