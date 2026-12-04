/**
 * Connects to an ESC/POS Bluetooth thermal printer and prints formatted receipt lines.
 */
export const printViaBluetooth = async ({
  title = "DukaanTrack Invoice",
  invoiceId = "",
  date = "",
  customer = "Walk-in Customer",
  paymentMode = "Cash",
  items = [],
  total = 0,
}) => {
  if (!navigator.bluetooth) {
    throw new Error("Web Bluetooth is not supported in this browser. Use Chrome or Edge.");
  }

  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: [0x18f0],
  });

  const server = await device.gatt.connect();
  const service = await server.getPrimaryService(0x18f0);
  const characteristic = await service.getCharacteristic(0x2af1);

  const ESC = "\x1B";
  const GS = "\x1D";
  const alignCenter = ESC + "a" + "\x01";
  const alignLeft = ESC + "a" + "\x00";
  const boldOn = ESC + "E" + "\x01";
  const boldOff = ESC + "E" + "\x00";
  const doubleHeight = ESC + "!" + "\x10";
  const normal = ESC + "!" + "\x00";

  let bill = "";
  bill += alignCenter + boldOn + doubleHeight + `${title}\n` + normal + boldOff;
  if (invoiceId) bill += `Invoice: ${invoiceId}\n`;
  if (date) bill += `${date}\n`;
  bill += alignLeft + `Customer: ${customer}\n`;
  bill += `Payment:  ${paymentMode}\n`;
  bill += "--------------------------------\n";
  bill += boldOn + "Item          Qty  Price   Total\n" + boldOff;
  bill += "--------------------------------\n";

  items.forEach((item) => {
    const name = String(item.name || item.productname || "").substring(0, 12).padEnd(12, " ");
    const qty = String(item.qty || item.quantity || 1).padStart(3, " ");
    const price = String(item.price || item.productSellingPrice || 0).padStart(6, " ");
    const lineTotal = String(
      (Number(item.price || item.productSellingPrice || 0) * Number(item.qty || item.quantity || 1))
    ).padStart(7, " ");
    bill += `${name} ${qty} ${price} ${lineTotal}\n`;
  });

  bill += "--------------------------------\n";
  bill += boldOn + doubleHeight + `Grand Total: Rs ${total}\n` + normal + boldOff;
  bill += "--------------------------------\n";
  bill += alignCenter + boldOn + "Thank you for shopping!\n\n\n" + boldOff;

  const encoder = new TextEncoder();
  const data = encoder.encode(bill);
  const chunkSize = 200;

  for (let i = 0; i < data.length; i += chunkSize) {
    await characteristic.writeValue(data.slice(i, i + chunkSize));
  }

  const cutCommand = new Uint8Array([0x1d, 0x56, 0x00]);
  await characteristic.writeValue(cutCommand);
};
