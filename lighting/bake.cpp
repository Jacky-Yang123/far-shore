// Offline diffuse transport for Far Shore. Coordinates are metres in the ship frame.
// The rasterizer exports real triangles including the emissive faces of every strip light.
// Each cell stores RGB diffuse radiosity and a visibility term for lighting changes.
#include <algorithm>
#include <cmath>
#include <vector>
#include <array>
#include <cstdint>
#include <cstdio>
#include <thread>
#include <atomic>
using namespace std;
struct P {
 float x=0,y=0,z=0;
 P operator+(P q) const {return {x+q.x,y+q.y,z+q.z};}
 P operator-(P q) const {return {x-q.x,y-q.y,z-q.z};}
 P operator*(float a) const {return {a*x,a*y,a*z};}
 P operator*(P a) const {return {x*a.x,y*a.y,z*a.z};}
 float dot()const{return x*x+y*y+z*z;}
};
struct Tri {P a,b,c,color;};
struct Cell{P albedo,emission;bool occupied=false;};
struct Gather{P incoming;float visible=0;};
template<class F> void parallel(int n,F f){
 atomic<int> counter(0);
 vector<thread> threads;
 for(unsigned i=0;i<max(2u,min(16u,thread::hardware_concurrency()-2));i++)threads.emplace_back([&]{
  for(;;){int first=counter.fetch_add(256);if(first>=n)return;
   for(int j=first;j<min(first+256,n);++j) f(j);}
 });
 for(auto&t:threads)t.join();
}
struct Grid{
 int X,Y,Z,N;
 float dx;
 P zero;
 bool inside;
 vector<Cell> grid;
 vector<P> outgoing,next;
 int index(int x,int y,int z) const{return x+X*(y+Y*z);}
 bool in(int x,int y,int z)const{return unsigned(x)<X&&unsigned(y)<Y&&unsigned(z)<Z;}
 Grid(int X,int Y,int Z,float h,P low,bool intRoom):X(X),Y(Y),Z(Z),N(X*Y*Z),dx(h),zero(low),inside(intRoom),grid(N),outgoing(N),next(N){}
 void stamp(P a,P b,P c,P color){
  float l=(a-b).dot(),m=(b-c).dot(),n=(a-c).dot();
  if(max(l,max(m,n))>.54f){
   if(l>=m&&l>=n){auto k=(a+b)*.5f;stamp(a,k,c,color);stamp(k,b,c,color);}
   else if(m>=n){auto k=(b+c)*.5f;stamp(a,b,k,color);stamp(a,k,c,color);}
   else {auto k=(a+c)*.5f;stamp(a,b,k,color);stamp(k,b,c,color);}
   return;
  }
  auto r=(a+b+c)*(1.f/3);
  int x=int(floor(r.x)),y=int(floor(r.y)),z=int(floor(r.z));
  if(!in(x,y,z))return;
  int i=index(x,y,z);
  auto&g=grid[i];g.occupied=true;
  if(color.x<0)g.emission=color*(inside?-1.75f:-.11f);
  else g.albedo=color*.78f;
 }
 void raster(Tri t){
  auto toGrid=[&](P p){return (p-zero)*(1/dx);};
  stamp(toGrid(t.a),toGrid(t.b),toGrid(t.c),t.color);
 }
 // Amanatides & Woo voxel traversal from the center of a probe to the first opaque patch.
 int ray(int x,int y,int z,P d)const{
  int ix=d.x<0?-1:1,iy=d.y<0?-1:1,iz=d.z<0?-1:1;
  float sx=1/(abs(d.x)+1e-9f),sy=1/(abs(d.y)+1e-9f),sz=1/(abs(d.z)+1e-9f);
  float tx=sx*.5f,ty=sy*.5f,tz=sz*.5f;
  while(true){
   if(tx<ty&&tx<tz){x+=ix;tx+=sx;}
   else if(ty<tz){y+=iy;ty+=sy;}
   else{z+=iz;tz+=sz;}
   if(!in(x,y,z))return -1;
   int q=index(x,y,z);if(grid[q].occupied)return q;
  }
 }
 static const int rays=96;
 array<P,rays> dirs;
 Gather gather(int i,bool surface) const{
  int x=i%X,y=i/X%Y,z=i/(X*Y),n=0;
  Gather g;
  for(auto d:dirs){
   int j=ray(x,y,z,d);
   if(j<0){g.visible+=1;g.incoming=g.incoming+(inside?P{.052f,.080f,.14f}:P{.35f,.48f,.62f})*(.64f+.46f*d.y);}
   else{
    if(surface){
     int delta=abs(i-j);
     if(delta==1||delta==X||delta==X*Y)continue;
    }
    g.incoming=g.incoming+outgoing[j];
   }
   ++n;
  }
  g.visible/=max(1,n);
  g.incoming=g.incoming*(1.f/max(1,n));
  return g;
 }
 void solve(const char* path){
  int lights=0;vector<int> patches;
  for(int k=0;k<rays;k++){
   float u=(k+.5f)/rays*2-1,r=sqrt(1-u*u),a=k*2.39996323f;
   dirs[k]={cosf(a)*r,u,sinf(a)*r};
  }
  for(int i=0;i<N;i++)if(grid[i].occupied){
    if(grid[i].emission.x>0)lights++;
    outgoing[i]=grid[i].emission;
    int x=i%X,y=i/X%Y,z=i/(X*Y);
    if(!x||!y||!z||x==X-1||y==Y-1||z==Z-1||!grid[i-1].occupied||!grid[i+1].occupied||!grid[i-X].occupied||!grid[i+X].occupied||!grid[i-X*Y].occupied||!grid[i+X*Y].occupied)patches.push_back(i);
  }
  printf("%s   surface patches %zu   emitters %d\n",path,patches.size(),lights);
  for(int bounce=1;bounce<=4;bounce++){
   parallel((int)patches.size(),[&](int j){int i=patches[j];
    auto g=gather(i,true);next[i]=grid[i].emission+grid[i].albedo*g.incoming;});
   outgoing.swap(next);
   double flux=0;for(int i:patches)flux+=outgoing[i].x-grid[i].emission.x;
   printf("bounce %d   diffuse red energy %.4f\n",bounce,flux);fflush(stdout);
  }
  using Pixel=array<uint8_t,4>;
  vector<Pixel> volume(N);
  parallel(N,[&](int i){
   auto g=gather(i,false);
   auto pack=[](float c){return (uint8_t)(255*sqrtf(clamp(c*.5f,0.f,1.f))+.5f);};
   P a=g.incoming;
   volume[i]={pack(a.x),pack(a.y),pack(a.z),(uint8_t)(255*g.visible+.5f)};
  });
  FILE*out=fopen(path,"wb");fwrite(volume.data(),sizeof(Pixel),N,out);fclose(out);
 }
};
int main(){
 for(int kind=0;kind<2;++kind){
  Grid g=kind?Grid(108,50,290,1.2f,{-64.8f,-3,-144},false):Grid(88,44,356,.4f,{-17.6f,4.4f,-112},true);
  const char* file=kind?"lighting/ship.tri":"lighting/cabin.tri";
  FILE*in=fopen(file,"rb");if(!in)return 2;
  Tri t;int total=0;
  while(fread(&t,sizeof(t),1,in)){g.raster(t);total++;}
  fclose(in);printf("triangles %d\n",total);
  g.solve(kind?"lighting/ship.bin":"lighting/cabin.bin");
 }
}
