export class Helper {
  static convertPriceToNumber(price: string): number {
    const value = price.replace(/[^0-9.]/g, "");
    return Number(value);
  }

  static getProductDetails() {
    if (!process.env.PRODUCT_NAME || !process.env.PRODUCT_QUANTITY || !process.env.TOTAL_PRICE) {
      throw new Error("Missing product configuration in .env");
    }

    return {
      productName: process.env.PRODUCT_NAME,
      productQuantity: process.env.PRODUCT_QUANTITY,
      totalPrice: process.env.TOTAL_PRICE,
    };
  }

  static getLoginDetails() {
    if (!process.env.APP_EMAIL || !process.env.APP_PASSWORD) {
      throw new Error("Missing login configuration in .env");
    }

    return {
      email: process.env.APP_EMAIL,
      password: process.env.APP_PASSWORD,
    };
  }
}
