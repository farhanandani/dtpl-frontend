import "./App.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StyleProvider } from "@ant-design/cssinjs";
import { App as AntdApp, ConfigProvider } from "antd";
import idID from "antd/locale/id_ID";
import dayjs from "dayjs";
import "dayjs/locale/id";
import { RouterProvider } from "react-router-dom";
import { theme } from "./lib/theme";
import { router } from "./routes/router";

// Nama bulan/hari di DatePicker ikut bahasa Indonesia.
dayjs.locale("id");

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Gaya antd masuk @layer antd (urutannya di App.css) supaya utility Tailwind bisa menimpanya. */}
      <StyleProvider layer>
        <ConfigProvider theme={theme} locale={idID}>
          <AntdApp>
            <RouterProvider router={router} />
          </AntdApp>
        </ConfigProvider>
      </StyleProvider>
    </QueryClientProvider>
  );
}

export default App;
