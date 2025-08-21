import React, { useState } from "react";
import axios from "axios";

function TestCartAPI() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const testGetCart = async () => {
    setLoading(true);
    setError("");
    setResult("");

    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("/api/cart", {
        headers: {
          "x-auth-token": token,
        },
      });

      setResult(JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.error("Error testing GET cart:", error);
      setError(
        `Error: ${error.message}\n${
          error.response ? JSON.stringify(error.response.data, null, 2) : ""
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  const testAddToCart = async () => {
    setLoading(true);
    setError("");
    setResult("");

    const testProduct = {
      productId: 999,
      name: "Test Product",
      price: 9.99,
      image: "https://via.placeholder.com/150",
      category: "Test",
      quantity: "1",
      unit: "pc",
      cartQuantity: 1,
    };

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post("/api/cart", testProduct, {
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
      });

      setResult(JSON.stringify(response.data, null, 2));
    } catch (error) {
      console.error("Error testing POST cart:", error);
      setError(
        `Error: ${error.message}\n${
          error.response ? JSON.stringify(error.response.data, null, 2) : ""
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>Test Cart API</h1>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={testGetCart}
          disabled={loading}
          style={{ padding: "10px", marginRight: "10px" }}
        >
          Test GET /api/cart
        </button>

        <button
          onClick={testAddToCart}
          disabled={loading}
          style={{ padding: "10px" }}
        >
          Test POST /api/cart
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {error && (
        <div
          style={{
            backgroundColor: "#ffeeee",
            padding: "15px",
            border: "1px solid #ff0000",
            borderRadius: "5px",
            marginBottom: "20px",
          }}
        >
          <h3>Error:</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>{error}</pre>
        </div>
      )}

      {result && (
        <div
          style={{
            backgroundColor: "#eeffee",
            padding: "15px",
            border: "1px solid #00ff00",
            borderRadius: "5px",
          }}
        >
          <h3>Success Result:</h3>
          <pre style={{ whiteSpace: "pre-wrap" }}>{result}</pre>
        </div>
      )}
    </div>
  );
}

export default TestCartAPI;
