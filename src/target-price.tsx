import { List } from "@raycast/api";
import { useState } from "react";

interface Price {
  value: number;
  percent: number;
}

export default function Command() {
  const [entryPrice, setEntryPrice] = useState("");

  const stopLossPrices = getStopLossPrices(entryPrice);
  const takeProfitPrices = getTakeProfitPrices(entryPrice);

  return (
    <List
      filtering={false}
      onSearchTextChange={setEntryPrice}
      searchBarPlaceholder="Entry price..."
    >
      <List.Section title="Stop Loss">
        {stopLossPrices.map((price) => (
          <List.Item
            key={price.value}
            title={price.value.toLocaleString("id-ID")}
            subtitle={price.percent.toFixed(3) + "%"}
          />
        ))}
      </List.Section>
      <List.Section title="Take Profit">
        {takeProfitPrices.map((price) => (
          <List.Item
            key={price.value}
            title={price.value.toLocaleString("id-ID")}
            subtitle={price.percent.toFixed(3) + "%"}
          />
        ))}
      </List.Section>
    </List>
  );
}

function getStopLossPrices(arg: string): Price[] {
  if (!arg) return [];

  const entryPrice = parseFloat(arg);
  const prices: Price[] = [];

  let prevPrice = entryPrice;
  let percent = 0;

  for (let i = 0; i < 3; i++) {
    const step = (function getStep() {
      if (prevPrice <= 200) return 1;
      if (prevPrice <= 500) return 2;
      if (prevPrice <= 2000) return 5;
      if (prevPrice <= 5000) return 10;
      return 25;
    })();

    prevPrice = prevPrice - step;
    percent = ((entryPrice - prevPrice) / entryPrice) * -100;

    prices.unshift({
      value: prevPrice,
      percent,
    });
  }

  return prices;
}

function getTakeProfitPrices(arg: string): Price[] {
  if (!arg) return [];

  const entryPrice = parseFloat(arg);
  const prices: Price[] = [];

  let prevPrice = entryPrice;
  let percent = 0;

  while (percent <= 5) {
    const step = (function getStep() {
      if (prevPrice < 200) return 1;
      if (prevPrice < 500) return 2;
      if (prevPrice < 2000) return 5;
      if (prevPrice < 5000) return 10;
      return 25;
    })();

    prevPrice = prevPrice + step;
    percent = ((prevPrice - entryPrice) / entryPrice) * 100;

    if (percent < 0.5) continue;

    prices.push({
      value: prevPrice,
      percent,
    });
  }

  return prices;
}
