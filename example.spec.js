import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.prestashop.com/#/en/front');
  await page.waitForSelector('iframe[name="framelive"]');
});


// ------------------------------------------------------------
// Test 1 – Registracija sa svim validnim podacima
// ----------------------------------------------------------
test('Sva validna polja', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojana@example.com');
  await frame.fill('#field-password', 'Ay@xV12!d');
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=Receive offers from our partners');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('text=Sign up for our newsletter');
  await frame.click('button[type="submit"]');

  await expect( //verifikujem da je ulogovano dobro
    frame.locator('.header-block__title.d-lg-inline.d-none')
  ).toHaveText('Bojana Grgurevic', { timeout: 15000 });
});


// ------------------------------------------------------------
// Test 2 – Registracija sa već postojećim emailom
// ----------------------------------------------------------

test('Email već postoji u sistemu', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojana@example.com'); // već registrovan email
  await frame.fill('#field-password', 'bojana123');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('button[type="submit"]');

  // Provera da se alert box pojavio
  await expect(frame.locator('.alert.alert-danger')).toBeVisible({ timeout: 15000 });

  // Provera da se pojavila odgovarajuca poruka
  await expect(frame.locator('.alert.alert-danger')).toHaveText(
    'The email is already used, please choose another one or sign in'
  );
});


// ------------------------------------------------------------
// Test 3 – Registracija sa obaveznim poljima
// ----------------------------------------------------------

test('Mandatory polja', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgur');
  await frame.fill('#field-email', 'bg9@example.com');
  await frame.fill('#field-password', 'bojana123');
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('button[type="submit"]');

  await expect( //verifikujem da je ulogovano dobro
    frame.locator('.header-block__title.d-lg-inline.d-none')
  ).toHaveText('Bojana Grgur');
 });


 // ------------------------------------------------------------
// Test 4 – Registracija bez password polja
// ----------------------------------------------------------

test('Password polje je prazno', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  // Otvori formu za registraciju
  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojanaa@example.com');
  await frame.fill('#field-password', ''); // ostavljeno prazno
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=Receive offers from our partners');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('text=Sign up for our newsletter');

  await frame.click('button[type="submit"]');

  // Cita native validationMessage za password polje
  const message = await frame.locator('#field-password').evaluate(el => {
    el.reportValidity(); // pokreće validaciju
    return el.validationMessage;
  });

  // Browser vraca poruku
  expect(message).toBe('Please fill out this field.');
});


// ------------------------------------------------------------
// Test 5 – Password minimalna duzina
// ----------------------------------------------------------
test('Password 8 karaktera', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojanna@gmail.com');
  await frame.fill('#field-password', 'Ay@xV12!'); //password 8 karaktera, pokriva donju granicu
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=Receive offers from our partners');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('text=Sign up for our newsletter');
  await frame.click('button[type="submit"]');

  // Pojavi se lokator
  await frame.waitForSelector('.header-block__title.d-lg-inline.d-none', { timeout: 15000 });

  // Proveri da tekst odgovara ulogovanom nalogu
  await expect(
    frame.locator('.header-block__title.d-lg-inline.d-none')
  ).toHaveText('Bojana Grgurevic', { timeout: 15000 });
});


// ------------------------------------------------------------
// Test 6 – Password maksimalna dužina (72 karaktera)
// ------------------------------------------------------------
test('Password 72 karaktera', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Tijana');
  await frame.fill('#field-lastname', 'Trifunovic');
  await frame.fill('#field-email', 'bojana72@example.com');

  // Password sa tačno 72 karaktera, kombinacija slova, brojeva i simbola
  const strongPassword72 = ('Ab@.23!').repeat(10) + 'Xy'; 
  console.log('Dužina lozinke:', strongPassword72.length);

  await frame.fill('#field-password', strongPassword72);
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=Receive offers from our partners');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('text=Sign up for our newsletter');

  await frame.click('button[type="submit"]');

  // Pojavi se lokator
  await frame.waitForSelector('.header-block__title.d-lg-inline.d-none', { timeout: 15000 });

  // Proveri da tekst odgovara ulogovanom nalogu
  await expect(
    frame.locator('.header-block__title.d-lg-inline.d-none')
  ).toHaveText('Tijana Trifunovic', { timeout: 15000 });
});

// ------------------------------------------------------------
// Test 7 – Password ispod donje granice (7 karaktera)
// ----------------------------------------------------------

test('Password 7 karaktera', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  // Otvori formu za registraciju
  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojana7@yahoo.com');
  await frame.fill('#field-password', 'Bo1234!');
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=Receive offers from our partners');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('text=Sign up for our newsletter');

  await frame.click('button[type="submit"]');

  // Verifikacija crvenog indikatora
  await expect(frame.locator('.progress-bar.bg-danger')).toBeVisible();

});


// ------------------------------------------------------------
// Test 8 – Password iznad gornje granice (73 karaktera)
// ----------------------------------------------------------
// Obsolete: Trenutno je moguće uneti maksimalno 72 karaktera,
// pa gornja granica ne može da se proveri. Juče je bilo moguće
// uneti i preko 100 karaktera, pa je test tada bio validan.
// Ostavljen u slucaju promene u aplikaciji

/*test('Password 73 karaktera', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.click('text=Mrs.');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojana73@example.com');

  // Napravljena promenljiva i u nju je smesteno 73 karaktera
  const strongPassword73 = ('Abc#23!').repeat(10) + 'XZ!'; 
  console.log('Dužina lozinke:', strongPassword73.length);
 

  await frame.fill('#field-password', strongPassword73);

  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=Receive offers from our partners');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('text=Sign up for our newsletter');

  await frame.click('button[type="submit"]');

  // Verifikacija crvenog indikatora
  await expect(frame.locator('.progress-bar.bg-danger')).toBeVisible();
}); */

// ------------------------------------------------------------
// Test 9 – Pogresan format za Last name
// ----------------------------------------------------------

test('Pogresan Last name format', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', '1234'); //nevalidan karakter
  await frame.fill('#field-email', 'bg4@example.com');
  await frame.fill('#field-password', 'bojana123');
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('button[type="submit"]');

  // Provera da se alert box pojavio
  await expect(frame.locator('.alert.alert-danger')).toBeVisible();

  // Provera da tekst odgovara
  await expect(frame.locator('.alert.alert-danger.mt-3.alert-dismissible')).toHaveText(
    'Invalid format.'
  );
});

// ------------------------------------------------------------
// Test 10 – Nevalidan e-mail
// ----------------------------------------------------------

// Provera da se alert box pojavio
test('Nevalidan email unos', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  await frame.click('text=Sign in');
  await frame.click('text=Create your account');
  await frame.fill('#field-firstname', 'Bojana');
  await frame.fill('#field-lastname', 'Grgurevic');
  await frame.fill('#field-email', 'bojana@@example'); // pogrešan format
  await frame.fill('#field-password', 'bojana123');
  await frame.fill('#field-birthday', '4/29/1991');
  await frame.click('text=I agree to the terms and conditions and the privacy policy');
  await frame.click('text=Customer data privacy');
  await frame.click('button[type="submit"]');

  // Pokupi native poruku
  const message = await frame.locator('#field-email').evaluate(el => {
    el.reportValidity();
    return el.validationMessage;
  });

  expect(message).toContain("A part following '@' should not contain the symbol '@'.");
});


// ------------------------------------------------------------
// Test 11 – Registracija na Spanskom jeziku
// ----------------------------------------------------------

test('Registracija na Spanskom', async ({ page }) => {
  const frame = page.frame({ name: 'framelive' });

  // Selektuj opciju "Español" iz dropdown-a
  await frame.selectOption('.form-select.js-language-selector', { label: 'Español' });
  await frame.waitForTimeout(2000); // kratka pauza da se stranica osveži

  // Sačekaj da se stranica osveži i prebaci na španski
  await frame.waitForSelector('text=Iniciar sesión');


  await frame.click('text=Iniciar sesión');
  await frame.click('text=Cree su cuenta');
  await frame.click('text=Sra.');
  await frame.fill('#field-firstname', 'Nadja');
  await frame.fill('#field-lastname', 'Perovic');
  await frame.fill('#field-email', 'n@example.com');
  await frame.fill('#field-password', 'Nadjap1234');
  await frame.fill('#field-birthday', '22/04/1991');
  await frame.click('text=Recibir ofertas de nuestros socios');
  await frame.click('text=Acepto las condiciones generales y la política de confidencialidad');
  await frame.click('text=Suscribirse a nuestro boletín de noticias');
  await frame.click('text=Privacidad de los datos del cliente');
  await frame.click('button[type="submit"]');

  await expect( //verifikujem da je ulogovano dobro
    frame.locator('.header-block__title.d-lg-inline.d-none')
  ).toHaveText('Nadja Perovic');
});