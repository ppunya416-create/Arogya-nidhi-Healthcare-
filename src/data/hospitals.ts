export interface Hospital {
  id: string;
  name: string;
  district: string;
  address: string;
  contact: string;
  schemes: string[];
}

export const HOSPITALS: Hospital[] = [
  {
    id: "h1",
    name: "Civil Hospital, Solan",
    district: "Solan",
    address: "The Mall Road, Solan, Himachal Pradesh",
    contact: "01792-223654",
    schemes: ["ab-pmjay", "jsy", "rbsk"]
  },
  {
    id: "h2",
    name: "District Hospital, Shimla",
    district: "Shimla",
    address: "Cart Road, Shimla, Himachal Pradesh",
    contact: "0177-2658976",
    schemes: ["ab-pmjay", "jsy"]
  },
  {
    id: "h3",
    name: "Sub-Divisional Hospital, Arki",
    district: "Solan",
    address: "Arki, District Solan, Himachal Pradesh",
    contact: "01796-220101",
    schemes: ["ab-pmjay", "rbsk"]
  },
  {
    id: "h4",
    name: "City Health Centre, Mandi",
    district: "Mandi",
    address: "Mandi Town, Himachal Pradesh",
    contact: "01905-222444",
    schemes: ["ab-pmjay", "jsy", "rbsk"]
  },
  {
    id: "h5",
    name: "Rural Hospital, Kangra",
    district: "Kangra",
    address: "Dharamshala Road, Kangra",
    contact: "01892-223344",
    schemes: ["ab-pmjay"]
  }
];
