import { AppLayout } from "@/components/layout/app-layout";
import { Route, Switch, Router as WouterRouter } from "wouter";
import Home from "@/pages/home";
import About from "@/pages/about";
import Menu from "@/pages/menu/index";
import MenuItemDetail from "@/pages/menu/[id]";
import Cart from "@/pages/cart";
import Order from "@/pages/order";
import OrderConfirmation from "@/pages/order-confirmation";
import FindUs from "@/pages/find-us";
import PaymentSuccess from "@/pages/payment-success";
import PaymentFailure from "@/pages/payment-failure";
import NotFound from "@/pages/not-found";

export function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/menu" component={Menu} />
        <Route path="/menu/:id" component={MenuItemDetail} />
        <Route path="/cart" component={Cart} />
        <Route path="/order" component={Order} />
        <Route path="/order/confirmation" component={OrderConfirmation} />
        <Route path="/find-us" component={FindUs} />
        <Route path="/payment/success" component={PaymentSuccess} />
        <Route path="/payment/failure" component={PaymentFailure} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}
