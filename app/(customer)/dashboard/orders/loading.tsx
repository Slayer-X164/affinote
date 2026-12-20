import LoadingRows from "../_components/LoadingRows";

export default function Loading() {
  return (
    <>
      <li className="sr-only" role="status">
        Loading your orders
      </li>
      <LoadingRows />
    </>
  );
}
