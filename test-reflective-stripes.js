const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    // Maximize window
    const context = page.context();
    const pages = context.pages();
    
    await page.goto('file://C:/Projeto Truck Var/index.html');
    await page.waitForLoadState('networkidle');
    
    console.log('✅ Page loaded successfully');
    
    // Test 1: Bitrem
    console.log('\n🧪 Testing Bitrem...');
    await page.selectOption('select#input_placa_bitrem', 'bitrem_7');
    await page.waitForTimeout(2000);
    console.log('✅ Bitrem 7 selected');
    
    // Test 2: Prancha
    console.log('\n🧪 Testing Prancha...');
    await page.selectOption('select#input_placa_prancha', 'prancha_reb_6_3');
    await page.waitForTimeout(2000);
    console.log('✅ Prancha Rebaixada selected');
    
    // Test 3: Carreta 14
    console.log('\n🧪 Testing Carreta 14...');
    await page.selectOption('select#input_placa_carreta', 'carreta_padrao');
    await page.waitForTimeout(2000);
    console.log('✅ Carreta Padrão (14m) selected');
    
    // Test 4: Carreta 15
    console.log('\n🧪 Testing Carreta 15...');
    await page.selectOption('select#input_placa_carreta', 'carreta_bau_15');
    await page.waitForTimeout(2000);
    console.log('✅ Carreta Baú (15m) selected');
    
    // Test 5: Sider
    console.log('\n🧪 Testing Sider...');
    await page.selectOption('select#input_placa_carreta', 'carreta_sider');
    await page.waitForTimeout(2000);
    console.log('✅ Sider selected');
    
    console.log('\n✅ All tests completed!');
    
    await browser.close();
})();
