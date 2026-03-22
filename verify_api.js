async function testAPI() {
  const baseUrl = 'http://localhost:3001/api';
  let userId;
  let headers;

  const log = (msg, data) => console.log(`[TEST] ${msg}`, data ? JSON.stringify(data) : '');

  try {
    // 1. Signup
    log('Testing Signup...');
    const signupRes = await fetch(`${baseUrl}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Verify Tester', email: `test_${Date.now()}@example.com`, password: 'password123' })
    });
    const signupData = await signupRes.json();
    if (!signupRes.ok) throw new Error(`Signup failed: ${JSON.stringify(signupData)}`);
    userId = signupData.user.id;
    headers = { 'Content-Type': 'application/json', 'x-user-id': userId };
    log('Signup successful', signupData.user);

    // 2. Budget
    log('Testing Budget Fetch...');
    const budgetRes = await fetch(`${baseUrl}/budget`, { headers });
    const budgetData = await budgetRes.json();
    log('Budget data', budgetData);

    log('Testing Budget Update...');
    const updateBudgetRes = await fetch(`${baseUrl}/budget`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ monthly: 6000, categories: { Food: 1000 } })
    });
    const updatedBudget = await updateBudgetRes.json();
    log('Updated budget', updatedBudget);

    // 3. Transactions
    log('Testing Create Transaction...');
    const txRes = await fetch(`${baseUrl}/transactions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: 'expense', category: 'Food', amount: 500, date: '2023-10-01', description: 'Lunch' })
    });
    const txData = await txRes.json();
    if (!txRes.ok) throw new Error(`Transaction failed: ${JSON.stringify(txData)}`);
    log('Created transaction', txData);

    log('Testing Fetch Transactions...');
    const txsRes = await fetch(`${baseUrl}/transactions`, { headers });
    const txsData = await txsRes.json();
    if (!Array.isArray(txsData) || txsData.length !== 1) throw new Error(`Fetch transactions failed: ${JSON.stringify(txsData)}`);
    log('Fetched transactions successfully, count = ' + txsData.length);

    // 4. Scholarships
    log('Testing Create Scholarship...');
    const schRes = await fetch(`${baseUrl}/scholarships`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: 'Merit Scholarship', amount: 10000, status: 'pending' })
    });
    const schData = await schRes.json();
    log('Created scholarship', schData);

    log('Testing Delete Scholarship...');
    const delSchRes = await fetch(`${baseUrl}/scholarships/${schData.id}`, { method: 'DELETE', headers });
    if (!delSchRes.ok) throw new Error('Failed to delete scholarship');
    log('Deleted scholarship successfully');

    // 5. Reminders
    log('Testing Create Reminder...');
    const remRes = await fetch(`${baseUrl}/reminders`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: 'Tuition Fee', dueDate: '2023-11-01', type: 'fee' })
    });
    const remData = await remRes.json();
    log('Created reminder', remData);

    log('Testing Delete Reminder...');
    const delRemRes = await fetch(`${baseUrl}/reminders/${remData.id}`, { method: 'DELETE', headers });
    if (!delRemRes.ok) throw new Error('Failed to delete reminder');
    log('Deleted reminder successfully');

    log('✅ All backend functionality tests passed successfully!');

  } catch (err) {
    console.error('❌ Test failed:', err.message);
  }
}

testAPI();
