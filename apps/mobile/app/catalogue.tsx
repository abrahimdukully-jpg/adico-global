import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from "react-native";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  retail_price: number | string | null;
  currency_code: string | null;
};

export default function CatalogueScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!supabase) {
        setError("The catalogue connection is being configured.");
        setLoading(false);
        return;
      }
      const { data, error: queryError } = await supabase
        .from("products")
        .select("id,name,description,category,image_url,retail_price,currency_code")
        .eq("is_active", true)
        .not("image_url", "is", null)
        .order("category", { ascending: true })
        .order("name", { ascending: true });
      if (!mounted) return;
      if (queryError) setError("We could not load the catalogue. Please try again later.");
      else setProducts((data ?? []) as Product[]);
      setLoading(false);
    }
    void load();
    return () => { mounted = false; };
  }, []);

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>Explore our products</Text>
      <Text style={styles.subheading}>Current listings and availability depend on your market.</Text>
      {loading ? <ActivityIndicator size="large" color="#C6A04A" style={styles.loader} /> :
        error ? <Text style={styles.message}>{error}</Text> :
        products.length === 0 ? <Text style={styles.message}>Product listings are being prepared.</Text> :
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.image_url ? <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="contain" /> : <View style={styles.imagePlaceholder}><Text>ADICo</Text></View>}
              <View style={styles.cardCopy}>
                <Text style={styles.category}>{item.category || "PRODUCT"}</Text>
                <Text style={styles.name}>{item.name}</Text>
                {item.description ? <Text style={styles.description} numberOfLines={3}>{item.description}</Text> : null}
                <Text style={styles.price}>Contact sales for price</Text>
              </View>
            </View>
          )}
        />
      }
      <Text style={styles.footnote}>Wholesale costs and supplier information are never displayed in this public catalogue.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 18, backgroundColor: "#F7F6F2" },
  heading: { color: "#343434", fontSize: 25, fontWeight: "800" },
  subheading: { color: "#777773", lineHeight: 21, marginTop: 6, marginBottom: 16 },
  loader: { marginTop: 48 },
  message: { color: "#526176", padding: 18, backgroundColor: "#fff", borderRadius: 12 },
  list: { gap: 12, paddingBottom: 24 },
  card: { flexDirection: "row", gap: 14, padding: 12, backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#DED9CC" },
  image: { width: 104, height: 116, backgroundColor: "#fff" },
  imagePlaceholder: { width: 104, height: 116, alignItems: "center", justifyContent: "center", backgroundColor: "#EEECE5" },
  cardCopy: { flex: 1, justifyContent: "center", gap: 5 },
  category: { color: "#C6A04A", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  name: { color: "#343434", fontSize: 16, fontWeight: "800" },
  description: { color: "#777773", fontSize: 12, lineHeight: 17 },
  price: { color: "#343434", fontSize: 12, fontWeight: "700", marginTop: 3 },
  footnote: { color: "#7b8798", fontSize: 11, lineHeight: 16, marginTop: 12 }
});
