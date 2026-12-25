const MAX_ATTEMPTS = 5;

/**
 * Increments a persistent PostgreSQL lockout counter in `dameos.challenges`.
 * Callers must respond normally (not throw) so `route()` commits the transaction.
 */
async function recordLockoutFailure(sql, accountId, kind = "login_lock") {
  const [updated] = await sql(
    `insert into challenges(account,kind,digest,expires,attempts)
     values($1,$2,'',now()+interval '5 minutes',1)
     on conflict(account,kind) do update set
       attempts = case when challenges.expires <= now() then 1 else challenges.attempts + 1 end,
       expires = case
         when challenges.expires <= now() or challenges.attempts + 1 >= $3
           then now() + interval '5 minutes'
         else challenges.expires
       end
     returning attempts, greatest(0, ceil(extract(epoch from (expires - now()))))::int as remaining`,
    accountId,
    kind,
    MAX_ATTEMPTS,
  );
  const attempts = updated?.attempts || 0;
  const remaining = Math.max(1, updated?.remaining || 300);
  return { locked: attempts >= MAX_ATTEMPTS, attempts, remaining };
}

async function clearLockout(sql, accountId, kind = "login_lock") {
  await sql("delete from challenges where account=$1 and kind=$2", accountId, kind);
}

module.exports = { MAX_ATTEMPTS, recordLockoutFailure, clearLockout };
