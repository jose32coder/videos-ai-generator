// Datos de demostración sintéticos y no sensibles para capturar las pantallas reales de Food360
// sin conectarse a Supabase ni a servicios externos.

const NOW = new Date();
const minsAgo = (m: number) => new Date(NOW.getTime() - m * 60_000).toISOString();

export const DEMO_USER_ID = "11111111-1111-4111-8111-111111111111";
export const DEMO_RESTAURANT_ID = "22222222-2222-4222-8222-222222222222";
export const DEMO_RESTAURANT_PUBLIC_ID = "33333333-3333-4333-8333-333333333333";
export const DEMO_RESTAURANT_SLUG = "bistro-360";
export const DEMO_RESTAURANT_NAME = "Bistro 360";
export const DEMO_ORDER_CODE = "F360-004821";
export const DEMO_ORDER_ID = "a4821000-4444-4444-8444-444444444821";
export const DEMO_TRACKING_TOKEN =
  "demoTrackingTokenFood360PromoSafeLocalSession0123456789";

export const DEMO_PRODUCTS = [
  {
    id: "55555555-5555-4555-8555-555555555001",
    name: "Burrata con Chili Crunch",
    description:
      "Burrata fresca con mermelada de chile asado, miel picante artesanal, cebolla crocante y brioche tostado.",
    price: 14.0,
    category_id: "66666666-6666-4666-8666-666666666001",
    category_name: "Entradas",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    is_active: true,
    is_out_of_stock: false,
    preparation_time_minutes: 10,
  },
  {
    id: "55555555-5555-4555-8555-555555555002",
    name: "Lomo a la Brasa",
    description:
      "Corte sellado a fuego lento con mantequilla de hierbas, puré ahumado y vegetales de temporada.",
    price: 26.0,
    category_id: "66666666-6666-4666-8666-666666666002",
    category_name: "Platos Fuertes",
    image_url:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
    is_active: true,
    is_out_of_stock: false,
    preparation_time_minutes: 18,
  },
  {
    id: "55555555-5555-4555-8555-555555555003",
    name: "Fideos Dan Dan Artesanales",
    description:
      "Pasta fresca hecha en casa con salsa de sésamo tostado, aceite de chile suave y cebollín.",
    price: 16.5,
    category_id: "66666666-6666-4666-8666-666666666002",
    category_name: "Platos Fuertes",
    image_url:
      "https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80",
    is_active: true,
    is_out_of_stock: false,
    preparation_time_minutes: 14,
  },
  {
    id: "55555555-5555-4555-8555-555555555004",
    name: "Calamares Crujientes Mala",
    description:
      "Calamares frescos con especias cítricas, emulsión de lima y mayonesa de wasabi suave.",
    price: 18.0,
    category_id: "66666666-6666-4666-8666-666666666001",
    category_name: "Entradas",
    image_url:
      "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80",
    is_active: true,
    is_out_of_stock: false,
    preparation_time_minutes: 12,
  },
  {
    id: "55555555-5555-4555-8555-555555555005",
    name: "Margarita Cítrica de la Casa",
    description:
      "Destilado artesanal de agave, piña asada, lima fresca y borde de sal ahumada.",
    price: 11.0,
    category_id: "66666666-6666-4666-8666-666666666003",
    category_name: "Bebidas",
    image_url:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=600&q=80",
    is_active: true,
    is_out_of_stock: false,
    preparation_time_minutes: 5,
  },
  {
    id: "55555555-5555-4555-8555-555555555006",
    name: "Bowl Crocante de Tofu",
    description:
      "Tofu marinado en soja y jengibre, vegetales salteados al wok y semillas de sésamo.",
    price: 15.0,
    category_id: "66666666-6666-4666-8666-666666666002",
    category_name: "Platos Fuertes",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    is_active: true,
    is_out_of_stock: false,
    preparation_time_minutes: 12,
  },
];

export const DEMO_ORDERS = [
  {
    id: DEMO_ORDER_ID,
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777001",
    customer_name_snapshot: "Sofía Morales",
    customer_phone_snapshot: "+1 555-0104",
    table_id: "88888888-8888-4888-8888-888888888004",
    table_session_id: "99999999-9999-4999-8999-999999999004",
    tables: { table_number: 4 },
    origin: "DINE_IN",
    status: "IN_PROGRESS",
    public_order_code: DEMO_ORDER_CODE,
    currency_snapshot: "USD",
    total_amount: 54.0,
    created_at: minsAgo(6),
    updated_at: minsAgo(2),
    customers: { id: "77777777-7777-4777-8777-777777777001", full_name: "Sofía Morales", phone: "+1 555-0104" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa001",
        order_id: DEMO_ORDER_ID,
        product_id: DEMO_PRODUCTS[0].id,
        product_name: "Burrata con Chili Crunch",
        quantity: 1,
        unit_price: 14.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa002",
        order_id: DEMO_ORDER_ID,
        product_id: DEMO_PRODUCTS[1].id,
        product_name: "Lomo a la Brasa",
        quantity: 1,
        unit_price: 26.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa003",
        order_id: DEMO_ORDER_ID,
        product_id: DEMO_PRODUCTS[4].id,
        product_name: "Margarita Cítrica de la Casa",
        quantity: 1,
        unit_price: 14.0,
      },
    ],
  },
  {
    id: "b4822000-4444-4444-8444-444444444822",
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777002",
    customer_name_snapshot: "Carlos Rojas",
    customer_phone_snapshot: "+1 555-0108",
    table_id: "88888888-8888-4888-8888-888888888002",
    table_session_id: "99999999-9999-4999-8999-999999999002",
    tables: { table_number: 2 },
    origin: "DINE_IN",
    status: "PENDING",
    public_order_code: "F360-004822",
    currency_snapshot: "USD",
    total_amount: 34.5,
    created_at: minsAgo(2),
    updated_at: minsAgo(2),
    customers: { id: "77777777-7777-4777-8777-777777777002", full_name: "Carlos Rojas", phone: "+1 555-0108" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa004",
        order_id: "44444444-4444-4444-8444-444444444822",
        product_id: DEMO_PRODUCTS[2].id,
        product_name: "Fideos Dan Dan Artesanales",
        quantity: 1,
        unit_price: 16.5,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa005",
        order_id: "44444444-4444-4444-8444-444444444822",
        product_id: DEMO_PRODUCTS[3].id,
        product_name: "Calamares Crujientes Mala",
        quantity: 1,
        unit_price: 18.0,
      },
    ],
  },
  {
    id: "c4823000-4444-4444-8444-444444444823",
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777003",
    customer_name_snapshot: "Elena Vargas",
    customer_phone_snapshot: "+1 555-0112",
    table_id: null,
    origin: "TAKEAWAY",
    status: "PENDING",
    public_order_code: "F360-004823",
    currency_snapshot: "USD",
    total_amount: 29.0,
    created_at: minsAgo(4),
    updated_at: minsAgo(4),
    customers: { id: "77777777-7777-4777-8777-777777777003", full_name: "Elena Vargas", phone: "+1 555-0112" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa006",
        order_id: "44444444-4444-4444-8444-444444444823",
        product_id: DEMO_PRODUCTS[0].id,
        product_name: "Burrata con Chili Crunch",
        quantity: 1,
        unit_price: 14.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa007",
        order_id: "44444444-4444-4444-8444-444444444823",
        product_id: DEMO_PRODUCTS[5].id,
        product_name: "Bowl Crocante de Tofu",
        quantity: 1,
        unit_price: 15.0,
      },
    ],
  },
  {
    id: "d4820000-4444-4444-8444-444444444824",
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777004",
    customer_name_snapshot: "Mateo Gómez",
    customer_phone_snapshot: "+1 555-0115",
    table_id: "88888888-8888-4888-8888-888888888006",
    table_session_id: "99999999-9999-4999-8999-999999999006",
    tables: { table_number: 6 },
    origin: "DINE_IN",
    status: "IN_PROGRESS",
    public_order_code: "F360-004820",
    currency_snapshot: "USD",
    total_amount: 52.0,
    created_at: minsAgo(11),
    updated_at: minsAgo(5),
    customers: { id: "77777777-7777-4777-8777-777777777004", full_name: "Mateo Gómez", phone: "+1 555-0115" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa008",
        order_id: "44444444-4444-4444-8444-444444444824",
        product_id: DEMO_PRODUCTS[1].id,
        product_name: "Lomo a la Brasa",
        quantity: 2,
        unit_price: 26.0,
      },
    ],
  },
  {
    id: "e4819000-4444-4444-8444-444444444825",
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777005",
    customer_name_snapshot: "Lucía Paredes",
    customer_phone_snapshot: "+1 555-0119",
    table_id: "88888888-8888-4888-8888-888888888001",
    table_session_id: "99999999-9999-4999-8999-999999999001",
    tables: { table_number: 1 },
    origin: "DINE_IN",
    status: "READY",
    public_order_code: "F360-004819",
    currency_snapshot: "USD",
    total_amount: 40.5,
    created_at: minsAgo(16),
    updated_at: minsAgo(1),
    customers: { id: "77777777-7777-4777-8777-777777777005", full_name: "Lucía Paredes", phone: "+1 555-0119" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa009",
        order_id: "44444444-4444-4444-8444-444444444825",
        product_id: DEMO_PRODUCTS[2].id,
        product_name: "Fideos Dan Dan Artesanales",
        quantity: 1,
        unit_price: 16.5,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa010",
        order_id: "44444444-4444-4444-8444-444444444825",
        product_id: DEMO_PRODUCTS[0].id,
        product_name: "Burrata con Chili Crunch",
        quantity: 1,
        unit_price: 14.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa011",
        order_id: "44444444-4444-4444-8444-444444444825",
        product_id: DEMO_PRODUCTS[4].id,
        product_name: "Margarita Cítrica de la Casa",
        quantity: 1,
        unit_price: 10.0,
      },
    ],
  },
  {
    id: "f4818000-4444-4444-8444-444444444826",
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777006",
    customer_name_snapshot: "Andrés Silva",
    customer_phone_snapshot: "+1 555-0124",
    table_id: null,
    origin: "DELIVERY",
    status: "READY",
    public_order_code: "F360-004818",
    currency_snapshot: "USD",
    total_amount: 44.0,
    delivery_address: "Av. Central 240, Torre Norte",
    created_at: minsAgo(22),
    updated_at: minsAgo(3),
    customers: { id: "77777777-7777-4777-8777-777777777006", full_name: "Andrés Silva", phone: "+1 555-0124" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa012",
        order_id: "44444444-4444-4444-8444-444444444826",
        product_id: DEMO_PRODUCTS[1].id,
        product_name: "Lomo a la Brasa",
        quantity: 1,
        unit_price: 26.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa013",
        order_id: "44444444-4444-4444-8444-444444444826",
        product_id: DEMO_PRODUCTS[3].id,
        product_name: "Calamares Crujientes Mala",
        quantity: 1,
        unit_price: 18.0,
      },
    ],
  },
  {
    id: "44444444-4444-4444-8444-444444444827",
    restaurant_id: DEMO_RESTAURANT_ID,
    customer_id: "77777777-7777-4777-8777-777777777007",
    customer_name_snapshot: "Valeria Cruz",
    customer_phone_snapshot: "+1 555-0130",
    table_id: "88888888-8888-4888-8888-888888888005",
    tables: { table_number: 5 },
    origin: "DINE_IN",
    status: "COMPLETED",
    public_order_code: "F360-004815",
    currency_snapshot: "USD",
    total_amount: 61.0,
    created_at: minsAgo(55),
    updated_at: minsAgo(15),
    customers: { id: "77777777-7777-4777-8777-777777777007", full_name: "Valeria Cruz", phone: "+1 555-0130" },
    order_items: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa014",
        order_id: "44444444-4444-4444-8444-444444444827",
        product_id: DEMO_PRODUCTS[1].id,
        product_name: "Lomo a la Brasa",
        quantity: 1,
        unit_price: 26.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa015",
        order_id: "44444444-4444-4444-8444-444444444827",
        product_id: DEMO_PRODUCTS[3].id,
        product_name: "Calamares Crujientes Mala",
        quantity: 1,
        unit_price: 18.0,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaa016",
        order_id: "44444444-4444-4444-8444-444444444827",
        product_id: DEMO_PRODUCTS[4].id,
        product_name: "Margarita Cítrica de la Casa",
        quantity: 1,
        unit_price: 17.0,
      },
    ],
  },
];

export const DEMO_TABLES = [1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
  const occupiedOrder = DEMO_ORDERS.find(
    (o) =>
      o.tables?.table_number === num &&
      ["PENDING", "IN_PROGRESS", "READY"].includes(o.status),
  );
  return {
    id: `88888888-8888-4888-8888-88888888800${num}`,
    restaurant_id: DEMO_RESTAURANT_ID,
    table_number: num,
    public_code: `bistro-360-mesa-${num}`,
    active_session: occupiedOrder
      ? {
          id: occupiedOrder.table_session_id || `99999999-9999-4999-8999-99999999900${num}`,
          opened_at: occupiedOrder.created_at,
          orders: [
            {
              id: occupiedOrder.id,
              status: occupiedOrder.status,
              origin: occupiedOrder.origin,
              total_amount: occupiedOrder.total_amount,
              currency_snapshot: "USD",
              customers: occupiedOrder.customers,
              order_items: occupiedOrder.order_items,
            },
          ],
        }
      : null,
  };
});

export const DEMO_DASHBOARD_SUMMARY = {
  generatedAt: NOW.toISOString(),
  currency: "USD",
  timezone: "America/Caracas",
  metrics: {
    salesToday: 1842.5,
    salesYesterday: 1590.0,
    salesChangePercent: 15.9,
    ordersToday: 46,
    ordersYesterday: 39,
    completedOrdersToday: 40,
    averageTicket: 40.05,
    totalTables: 8,
    occupiedTables: 4,
    occupancyPercent: 50,
  },
  salesSeries: [
    { date: "2026-12-10", label: "Jue", sales: 1320 },
    { date: "2026-12-11", label: "Vie", sales: 1940 },
    { date: "2026-12-12", label: "Sáb", sales: 2310 },
    { date: "2026-12-13", label: "Dom", sales: 2080 },
    { date: "2026-12-14", label: "Lun", sales: 1410 },
    { date: "2026-12-15", label: "Mar", sales: 1590 },
    { date: "2026-12-16", label: "Hoy", sales: 1842.5 },
  ],
  orderStatuses: [
    { status: "COMPLETED", count: 142 },
    { status: "IN_PROGRESS", count: 8 },
    { status: "PENDING", count: 5 },
    { status: "READY", count: 4 },
  ],
  popularProducts: [
    { id: DEMO_PRODUCTS[1].id, name: "Lomo a la Brasa", quantity: 42, revenue: 1092 },
    { id: DEMO_PRODUCTS[0].id, name: "Burrata con Chili Crunch", quantity: 56, revenue: 784 },
    { id: DEMO_PRODUCTS[2].id, name: "Fideos Dan Dan Artesanales", quantity: 38, revenue: 627 },
    { id: DEMO_PRODUCTS[3].id, name: "Calamares Crujientes Mala", quantity: 31, revenue: 558 },
  ],
  popularCategories: [
    { id: "66666666-6666-4666-8666-666666666002", name: "Platos Fuertes", quantity: 94, revenue: 2040 },
    { id: "66666666-6666-4666-8666-666666666001", name: "Entradas", quantity: 87, revenue: 1342 },
    { id: "66666666-6666-4666-8666-666666666003", name: "Bebidas", quantity: 64, revenue: 704 },
  ],
  recentOrders: DEMO_ORDERS.slice(0, 5).map((o) => ({
    id: o.id,
    customerName: o.customer_name_snapshot,
    tableNumber: o.tables?.table_number ?? null,
    origin: o.origin,
    status: o.status,
    totalAmount: o.total_amount,
    currencySnapshot: "USD",
    createdAt: o.created_at,
  })),
};

export const DEMO_SALES_OVERVIEW = {
  meta: {
    restaurantCurrency: "USD",
    timezone: "America/Caracas",
    period: "last_7_days",
    granularity: "day",
    startDate: "2026-12-10",
    endDate: "2026-12-16",
    previousStartDate: "2026-12-03",
    previousEndDate: "2026-12-09",
    selectedCurrency: "USD",
    effectiveCurrency: "USD",
    availableCurrencies: ["USD"],
    hasMixedCurrencies: false,
    hasLegacyWithoutCompletedAt: false,
    hasLegacyWithoutCurrency: false,
  },
  summary: {
    currency: "USD",
    isUnspecifiedCurrency: false,
    revenue: 12492.5,
    salesCount: 312,
    averageTicket: 40.04,
    unitsSold: 748,
    comparison: {
      revenue: 10980.0,
      salesCount: 281,
      averageTicket: 39.07,
      unitsSold: 682,
      revenueDeltaPercent: 13.8,
      salesCountDeltaPercent: 11.0,
    },
  },
  totalsByCurrency: [
    {
      currency: "USD",
      isUnspecified: false,
      revenue: 12492.5,
      salesCount: 312,
      averageTicket: 40.04,
      unitsSold: 748,
    },
  ],
  series: [
    { key: "2026-12-10", label: "10 Dic", revenue: 1320, salesCount: 34, unitsSold: 82, previousRevenue: 1180 },
    { key: "2026-12-11", label: "11 Dic", revenue: 1940, salesCount: 49, unitsSold: 118, previousRevenue: 1710 },
    { key: "2026-12-12", label: "12 Dic", revenue: 2310, salesCount: 57, unitsSold: 139, previousRevenue: 2050 },
    { key: "2026-12-13", label: "13 Dic", revenue: 2080, salesCount: 51, unitsSold: 124, previousRevenue: 1890 },
    { key: "2026-12-14", label: "14 Dic", revenue: 1410, salesCount: 36, unitsSold: 85, previousRevenue: 1290 },
    { key: "2026-12-15", label: "15 Dic", revenue: 1590, salesCount: 39, unitsSold: 92, previousRevenue: 1420 },
    { key: "2026-12-16", label: "16 Dic", revenue: 1842.5, salesCount: 46, unitsSold: 108, previousRevenue: 1440 },
  ],
  byOrigin: [
    { origin: "DINE_IN", salesCount: 194, revenue: 7995.0, unitsSold: 472, sharePercent: 64.0 },
    { origin: "TAKEAWAY", salesCount: 74, revenue: 2812.5, unitsSold: 174, sharePercent: 22.5 },
    { origin: "DELIVERY", salesCount: 44, revenue: 1685.0, unitsSold: 102, sharePercent: 13.5 },
  ],
  topProducts: [
    { productKey: "p1", productId: DEMO_PRODUCTS[1].id, productName: "Lomo a la Brasa", unitsSold: 146, revenue: 3796.0, sharePercent: 30.4, orderCount: 118 },
    { productKey: "p2", productId: DEMO_PRODUCTS[0].id, productName: "Burrata con Chili Crunch", unitsSold: 184, revenue: 2576.0, sharePercent: 20.6, orderCount: 152 },
    { productKey: "p3", productId: DEMO_PRODUCTS[2].id, productName: "Fideos Dan Dan Artesanales", unitsSold: 128, revenue: 2112.0, sharePercent: 16.9, orderCount: 110 },
    { productKey: "p4", productId: DEMO_PRODUCTS[3].id, productName: "Calamares Crujientes Mala", unitsSold: 98, revenue: 1764.0, sharePercent: 14.1, orderCount: 89 },
    { productKey: "p5", productId: DEMO_PRODUCTS[4].id, productName: "Margarita Cítrica de la Casa", unitsSold: 122, revenue: 1342.0, sharePercent: 10.7, orderCount: 95 },
  ],
};

export const DEMO_SALES_LIST = {
  success: true,
  data: [
    {
      id: "44444444-4444-4444-8444-444444444827",
      publicOrderCode: "F360-004815",
      createdAt: minsAgo(55),
      completedAt: minsAgo(15),
      effectiveDate: minsAgo(15),
      dateBasis: "completed_at",
      customerName: "Valeria Cruz",
      customerPhone: "+1 555-0130",
      origin: "DINE_IN",
      tableNumber: 5,
      itemsCount: 3,
      totalAmount: 61.0,
      currency: "USD",
      commercialStatus: "COMPLETED",
      paymentMethod: "CARD",
    },
    {
      id: "44444444-4444-4444-8444-444444444828",
      publicOrderCode: "F360-004814",
      createdAt: minsAgo(80),
      completedAt: minsAgo(40),
      effectiveDate: minsAgo(40),
      dateBasis: "completed_at",
      customerName: "Diego Navarro",
      customerPhone: "+1 555-0134",
      origin: "TAKEAWAY",
      tableNumber: null,
      itemsCount: 2,
      totalAmount: 42.5,
      currency: "USD",
      commercialStatus: "COMPLETED",
      paymentMethod: "TRANSFER",
    },
    {
      id: "44444444-4444-4444-8444-444444444829",
      publicOrderCode: "F360-004813",
      createdAt: minsAgo(110),
      completedAt: minsAgo(75),
      effectiveDate: minsAgo(75),
      dateBasis: "completed_at",
      customerName: "Camila Herrera",
      customerPhone: "+1 555-0141",
      origin: "DINE_IN",
      tableNumber: 3,
      itemsCount: 4,
      totalAmount: 78.0,
      currency: "USD",
      commercialStatus: "COMPLETED",
      paymentMethod: "CARD",
    },
  ],
  pagination: { page: 1, pageSize: 15, total: 312, totalPages: 21 },
  availableCurrencies: ["USD"],
};

export const DEMO_NOTIFICATIONS = [
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb001",
    restaurantId: DEMO_RESTAURANT_ID,
    userId: DEMO_USER_ID,
    orderId: DEMO_ORDER_ID,
    publicOrderCode: DEMO_ORDER_CODE,
    eventType: "PUBLIC_ORDER_CREATED",
    title: "Nuevo pedido público · Mesa 4",
    body: "Sofía Morales realizó el pedido F360-004821 por $54.00 (3 artículos).",
    isRead: false,
    readAt: null,
    createdAt: minsAgo(2),
    metadata: { origin: "DINE_IN", tableNumber: 4 },
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb002",
    restaurantId: DEMO_RESTAURANT_ID,
    userId: DEMO_USER_ID,
    orderId: "44444444-4444-4444-8444-444444444825",
    publicOrderCode: "F360-004819",
    eventType: "ORDER_STATUS_CHANGED",
    title: "Pedido listo para servir · Mesa 1",
    body: "Cocina marcó la orden F360-004819 como Lista para servir.",
    isRead: false,
    readAt: null,
    createdAt: minsAgo(4),
    metadata: { status: "READY", tableNumber: 1 },
  },
  {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb003",
    restaurantId: DEMO_RESTAURANT_ID,
    userId: DEMO_USER_ID,
    orderId: "44444444-4444-4444-8444-444444444822",
    publicOrderCode: "F360-004822",
    eventType: "PUBLIC_ORDER_CREATED",
    title: "Nuevo pedido por QR · Mesa 2",
    body: "Carlos Rojas envió la orden F360-004822 por $34.50.",
    isRead: true,
    readAt: minsAgo(1),
    createdAt: minsAgo(7),
    metadata: { origin: "DINE_IN", tableNumber: 2 },
  },
];

export const DEMO_PUBLIC_RESTAURANT = {
  publicId: DEMO_RESTAURANT_PUBLIC_ID,
  name: DEMO_RESTAURANT_NAME,
  slug: DEMO_RESTAURANT_SLUG,
  description:
    "Cocina contemporánea de autor, ingredientes frescos de estación y experiencia digital fluida desde tu mesa.",
  phone: "+1 555-0199",
  whatsapp: "+1 555-0199",
  whatsappUrl: "https://wa.me/15550199",
  address: "Av. Principal Gastronómica 420",
  currency: "USD",
  logoUrl: null,
  instagramUrl: "https://instagram.com/bistro360demo",
  tiktokUrl: "https://tiktok.com/@bistro360demo",
  googleBusinessUrl: "https://maps.google.com/?q=Bistro+360",
  wifi: {
    ssid: "Bistro360_Invitados",
    password: null,
  },
  publicPagePublished: true,
  isOpen: true,
};

export const DEMO_PUBLIC_MENU = {
  categories: [
    { id: "66666666-6666-4666-8666-666666666001", label: "Entradas", sortOrder: 1 },
    { id: "66666666-6666-4666-8666-666666666002", label: "Platos Fuertes", sortOrder: 2 },
    { id: "66666666-6666-4666-8666-666666666003", label: "Bebidas", sortOrder: 3 },
  ],
  products: DEMO_PRODUCTS.map((p) => ({
    id: p.id,
    categoryId: p.category_id,
    name: p.name,
    description: p.description,
    price: p.price,
    image: p.image_url,
    available: true,
    model3DEnabled: false,
    model3DUrl: null,
  })),
};

export const DEMO_PROFILE = {
  id: DEMO_USER_ID,
  email: "admin@bistro360.demo",
  fullName: "Andrea Mendoza",
  phone: "+1 555-0100",
  avatarUrl: null,
  role: "admin",
  activeRestaurantId: DEMO_RESTAURANT_ID,
  isSuperadmin: false,
  memberships: [
    {
      restaurantId: DEMO_RESTAURANT_ID,
      role: "admin",
      restaurant: {
        id: DEMO_RESTAURANT_ID,
        name: DEMO_RESTAURANT_NAME,
        slug: DEMO_RESTAURANT_SLUG,
        status: "active",
        currency: "USD",
      },
    },
  ],
};

export function createDemoJwt(): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: DEMO_USER_ID,
      aud: "authenticated",
      role: "authenticated",
      email: "admin@bistro360.demo",
      exp: 2099999999,
      iat: 1700000000,
    }),
  ).toString("base64url");
  return `${header}.${payload}.localDemoSignatureNotForProduction`;
}

export function createDemoSessionObject() {
  const token = createDemoJwt();
  return {
    access_token: token,
    token_type: "bearer",
    expires_in: 360000,
    expires_at: 2099999999,
    refresh_token: "local-demo-refresh-token",
    user: {
      id: DEMO_USER_ID,
      aud: "authenticated",
      role: "authenticated",
      email: "admin@bistro360.demo",
      email_confirmed_at: "2026-01-01T00:00:00.000Z",
      user_metadata: { full_name: "Andrea Mendoza" },
      app_metadata: { provider: "email" },
      created_at: "2026-01-01T00:00:00.000Z",
    },
  };
}
