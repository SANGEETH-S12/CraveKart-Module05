import React, { useEffect, useState } from 'react';
import { Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { create } from 'zustand';

type Food = { id: string; name: string; description: string; price: number; emoji: string; category: string };
const foods: Food[] = [
  {id:'1',name:'Classic Burger',description:'Grilled patty, lettuce and house sauce',price:149,emoji:'🍔',category:'Popular'},
  {id:'2',name:'Margherita Pizza',description:'Mozzarella, basil and tomato',price:229,emoji:'🍕',category:'Popular'},
  {id:'3',name:'Veg Noodles',description:'Wok tossed noodles and vegetables',price:129,emoji:'🍜',category:'Meals'},
  {id:'4',name:'Paneer Wrap',description:'Spiced paneer with fresh veggies',price:119,emoji:'🌯',category:'Meals'},
  {id:'5',name:'Chocolate Shake',description:'Thick chocolate milkshake',price:99,emoji:'🥤',category:'Drinks'}
];
type CartLine = { food: Food; qty: number };
type Store = { cart: CartLine[]; add: (food:Food)=>void; remove:(id:string)=>void; clear:()=>void };
const useCart = create<Store>((set)=>({
  cart:[],
  add:(food)=>set(s=>{const found=s.cart.find(x=>x.food.id===food.id);return {cart:found?s.cart.map(x=>x.food.id===food.id?{...x,qty:x.qty+1}:x):[...s.cart,{food,qty:1}]};}),
  remove:(id)=>set(s=>({cart:s.cart.map(x=>x.food.id===id?{...x,qty:x.qty-1}:x).filter(x=>x.qty>0)})),
  clear:()=>set({cart:[]})
}));

Notifications.setNotificationHandler({handleNotification:async()=>({shouldShowAlert:true,shouldPlaySound:false,shouldSetBadge:false,shouldShowBanner:true,shouldShowList:true})});

class AppBoundary extends React.Component<React.PropsWithChildren, {failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:Error){console.warn('App error caught:',error.message);}
  render(){if(this.state.failed)return <View style={styles.center}><Text style={styles.title}>Something went wrong</Text><Text>Please restart the app.</Text></View>;return this.props.children;}
}

function MainApp(){
  const cart=useCart(s=>s.cart), add=useCart(s=>s.add), remove=useCart(s=>s.remove), clear=useCart(s=>s.clear);
  const [category,setCategory]=useState('All');
  const [address,setAddress]=useState('Add delivery location');
  const [photo,setPhoto]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const total=cart.reduce((sum,x)=>sum+x.food.price*x.qty,0);
  const count=cart.reduce((sum,x)=>sum+x.qty,0);
  const filtered=foods.filter(f=>category==='All'||f.category===category);

  useEffect(()=>{(async()=>{try{await Notifications.requestPermissionsAsync();}catch(e){console.warn(e);}})();},[]);

  const getLocation=async()=>{
    try{
      const permission=await Location.requestForegroundPermissionsAsync();
      if(permission.status!=='granted'){Alert.alert('Permission needed','Location permission was not granted.');return;}
      const pos=await Location.getCurrentPositionAsync({});
      setAddress(`Location: ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`);
    }catch{Alert.alert('Location unavailable','Please try again later.');}
  };
  const choosePhoto=async()=>{
    const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
    if(!permission.granted){Alert.alert('Permission needed','Gallery permission was not granted.');return;}
    const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],quality:0.7});
    if(!result.canceled)setPhoto(result.assets[0].uri);
  };
  const checkout=async()=>{
    if(!cart.length){Alert.alert('Your cart is empty','Add an item before checkout.');return;}
    setBusy(true);
    try{
      await Notifications.scheduleNotificationAsync({content:{title:'Order placed!',body:`Your order total is ₹${total}. Thanks for ordering!`},trigger:null});
      Alert.alert('Order confirmed',`Your demo order total is ₹${total}.`,[{text:'OK',onPress:clear}]);
    }catch{Alert.alert('Order saved','Notification could not be shown, but this demo order is complete.');clear();}
    finally{setBusy(false);}
  };

  return <SafeAreaView style={styles.safe}><StatusBar style="dark"/><ScrollView contentContainerStyle={styles.container}>
    <View style={styles.header}><View><Text style={styles.kicker}>MODULE 05 • ADVANCED MOBILE</Text><Text style={styles.title}>CraveKart 🍽️</Text></View><View style={styles.cartBadge}><Text style={styles.cartBadgeText}>🛒 {count}</Text></View></View>
    <TouchableOpacity style={styles.location} onPress={getLocation}><Text style={styles.locationText}>📍 {address}  ·  Tap to detect</Text></TouchableOpacity>
    <View style={styles.hero}><Text style={styles.heroSmall}>FRESH FOOD, FAST DELIVERY</Text><Text style={styles.heroTitle}>Good food.{'\n'}Good mood.</Text><Text style={styles.heroSub}>Order your favourites in a few taps.</Text></View>
    <View style={styles.rowBetween}><Text style={styles.section}>Explore menu</Text><TouchableOpacity onPress={choosePhoto}><Text style={styles.action}>＋ Add photo</Text></TouchableOpacity></View>
    {photo&&<Image source={{uri:photo}} style={styles.photo}/>}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>{['All','Popular','Meals','Drinks'].map(c=><TouchableOpacity key={c} onPress={()=>setCategory(c)} style={[styles.chip,category===c&&styles.chipActive]}><Text style={[styles.chipText,category===c&&styles.chipTextActive]}>{c}</Text></TouchableOpacity>)}</ScrollView>
    {filtered.map(food=><View key={food.id} style={styles.foodCard}><View style={styles.foodEmoji}><Text style={{fontSize:34}}>{food.emoji}</Text></View><View style={styles.foodInfo}><Text style={styles.foodName}>{food.name}</Text><Text style={styles.foodDesc}>{food.description}</Text><Text style={styles.price}>₹{food.price}</Text></View><TouchableOpacity style={styles.addButton} onPress={()=>add(food)}><Text style={styles.addButtonText}>＋</Text></TouchableOpacity></View>)}
    <View style={styles.cartPanel}><Text style={styles.section}>Your cart ({count})</Text>{cart.length===0?<Text style={styles.muted}>Your cart is empty. Add something tasty!</Text>:cart.map(line=><View key={line.food.id} style={styles.cartLine}><Text style={styles.cartItem}>{line.food.emoji} {line.food.name} × {line.qty}</Text><View style={styles.qtyRow}><TouchableOpacity onPress={()=>remove(line.food.id)} style={styles.qtyButton}><Text>−</Text></TouchableOpacity><TouchableOpacity onPress={()=>add(line.food)} style={styles.qtyButton}><Text>＋</Text></TouchableOpacity></View></View>)}<View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.total}>₹{total}</Text></View><TouchableOpacity disabled={busy||!cart.length} onPress={checkout} style={[styles.checkout,(!cart.length||busy)&&{opacity:0.5}]}><Text style={styles.checkoutText}>{busy?'Please wait...':'Place demo order'}</Text></TouchableOpacity></View>
    <Text style={styles.footer}>Demo project • Expo • Zustand • Location • Gallery • Notifications</Text>
  </ScrollView></SafeAreaView>;
}
export default function App(){return <AppBoundary><MainApp/></AppBoundary>}

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#fffaf5'},container:{padding:18,paddingBottom:36},header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:16},kicker:{fontSize:10,fontWeight:'800',letterSpacing:1.4,color:'#ea580c'},title:{fontSize:28,fontWeight:'900',color:'#1c1917'},cartBadge:{backgroundColor:'#ffedd5',padding:12,borderRadius:18},cartBadgeText:{fontWeight:'800',color:'#9a3412'},location:{backgroundColor:'#fff',padding:13,borderRadius:13,marginBottom:15,borderWidth:1,borderColor:'#fed7aa'},locationText:{color:'#7c2d12',fontWeight:'600',fontSize:12},hero:{backgroundColor:'#ea580c',borderRadius:22,padding:22,marginBottom:22},heroSmall:{color:'#ffedd5',fontSize:10,fontWeight:'800',letterSpacing:1.4},heroTitle:{color:'#fff',fontSize:32,fontWeight:'900',marginTop:8},heroSub:{color:'#ffedd5',marginTop:7},rowBetween:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},section:{fontSize:20,fontWeight:'900',color:'#1c1917',marginBottom:12},action:{color:'#c2410c',fontWeight:'800'},categories:{marginBottom:12},chip:{paddingVertical:9,paddingHorizontal:18,backgroundColor:'#f5f5f4',borderRadius:20,marginRight:8},chipActive:{backgroundColor:'#292524'},chipText:{color:'#57534e',fontWeight:'700'},chipTextActive:{color:'#fff'},foodCard:{flexDirection:'row',alignItems:'center',backgroundColor:'#fff',padding:12,borderRadius:17,marginBottom:11,borderWidth:1,borderColor:'#f5e8dc'},foodEmoji:{width:58,height:58,backgroundColor:'#fff7ed',borderRadius:14,alignItems:'center',justifyContent:'center'},foodInfo:{flex:1,marginLeft:12},foodName:{fontSize:15,fontWeight:'800',color:'#292524'},foodDesc:{fontSize:11,color:'#78716c',marginTop:3},price:{fontSize:14,fontWeight:'900',color:'#c2410c',marginTop:5},addButton:{width:35,height:35,backgroundColor:'#ea580c',borderRadius:12,alignItems:'center',justifyContent:'center'},addButtonText:{color:'#fff',fontSize:22,fontWeight:'800'},cartPanel:{backgroundColor:'#fff',borderRadius:20,padding:16,marginTop:14,borderWidth:1,borderColor:'#fed7aa'},muted:{color:'#78716c'},cartLine:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:8},cartItem:{fontWeight:'700',color:'#44403c'},qtyRow:{flexDirection:'row',gap:8},qtyButton:{backgroundColor:'#ffedd5',paddingHorizontal:10,paddingVertical:5,borderRadius:8},totalRow:{borderTopWidth:1,borderColor:'#eee',marginTop:12,paddingTop:12,flexDirection:'row',justifyContent:'space-between'},totalLabel:{fontWeight:'800',fontSize:16},total:{fontWeight:'900',fontSize:20,color:'#c2410c'},checkout:{backgroundColor:'#292524',padding:15,borderRadius:13,alignItems:'center',marginTop:14},checkoutText:{color:'#fff',fontWeight:'900'},footer:{textAlign:'center',color:'#a8a29e',fontSize:10,marginTop:20},photo:{width:'100%',height:150,borderRadius:14,marginBottom:12},center:{flex:1,alignItems:'center',justifyContent:'center'}
});
