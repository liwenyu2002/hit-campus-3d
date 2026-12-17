// Bake three orthographic views and four depth slices per view. UV origin
// is the first scanline. Texture samples are in the glTF coordinate system.
#include <cstdint>
#include <cmath>
#include <algorithm>
using namespace std;
struct Vec { float x,y,z,u,v,nx,ny,nz; };
struct Pixel { uint8_t r,g,b,a; };
static float light[64][64][64];
static int cell(float x){return clamp(int(64*x),0,63);}
extern "C" void irradiance(Vec* vert,int n){
  float occ[64][64][64]={};
  for(int j=0;j<n;j++){
    auto p=vert[j]; occ[cell(p.y)][cell(p.x)][cell(p.z)]+=1;
  }
  float k=1.5e5f/n;
  for(int i=63;i>=0;--i)for(int j=0;j<64;j++)for(int l=0;l<64;l++){
    float a=0;
    for(int t=1;t<=22 && i+t<64;t++)for(int u=-1;u<=1;u++)for(int v=-1;v<=1;v++){
      int x=j+u*(1+t/4)-t/3,z=l+v*(1+t/4)+t/4;
      if(x>=0&&x<64&&z>=0&&z<64) a+=min(1.f,k*occ[i+t][x][z]);
    }
    light[i][j][l]=.44f+.75f*expf(-.021f*a);
  }
}
extern "C" void project(int dim,Pixel *out,float *buffer,Vec *v,uint32_t *faces,int n,Pixel *tex,int leaf){
  auto write=[&](int i,float d, Pixel p){
    if(d>buffer[i]){buffer[i]=d;out[i]=p;}
  };
  auto byte=[](float x){return (uint8_t)clamp(x,0.f,251.f);};
  for(int i=0;i<n;i++,faces+=3){
    auto a=v[faces[0]],b=v[faces[1]],c=v[faces[2]];
    float x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3;
    float shade=light[cell(y)][cell(x)][cell(z)];
    float sun=abs(.78f*a.ny-.5f*a.nx+.37f*a.nz);
    float gain=(leaf? (.65f+.57f*sun) : (.7f+.46f*sun))*(.86f+.22f*y)*shade;
    if(!leaf)gain=max(.52f,gain);
    for(int m=0;m<3;m++){
      auto trans=[&](Vec p){
        if(m==1)swap(p.x,p.z); if(m==2)swap(p.y,p.z);
        p.x=3+p.x*(dim-6); p.y=3+p.y*(dim-6);return p;
      };
      auto A=trans(a),B=trans(b),C=trans(c);
      int x0=max(0,(int)ceil(min({A.x,B.x,C.x}))),x1=min(dim-1,(int)floor(max({A.x,B.x,C.x})));
      int y0=max(0,(int)ceil(min({A.y,B.y,C.y}))),y1=min(dim-1,(int)floor(max({A.y,B.y,C.y})));
      if(x0>x1||y0>y1)continue;
      float u=B.x-A.x,w=B.y-A.y,r=C.x-A.x,s=C.y-A.y;
      float det=u*s-w*r;if(abs(det)<1.e-6f)continue;
      float id=1/det;
      int layer=clamp(int(4*(A.z+B.z+C.z)/3),0,3);
      for(int Y=y0;Y<=y1;++Y)for(int X=x0;X<=x1;++X){
        float j=((X-A.x)*s-(Y-A.y)*r)*id,k=((Y-A.y)*u-(X-A.x)*w)*id,h=1-j-k;
        if(min({j,k,h})<-.00001f)continue;
        float z=A.z*h+B.z*j+C.z*k;
        int idx=((layer*dim+Y)*4+m)*dim+X,full=((m*dim+Y)*4+3)*dim+X;
        if(z<=buffer[idx] && z<=buffer[full])continue;
        int U=int(floor(1024*(h*a.u+j*b.u+k*c.u)))&1023,V=int(floor(1024*(h*a.v+j*b.v+k*c.v)))&1023;
        Pixel t=tex[V*1024+U];if(t.a<98)continue;
        Pixel pix={byte(t.r*gain*(leaf?.93f:1)),byte(t.g*gain),byte(t.b*gain+(leaf?12:5)),255};
        write(idx,z,pix);write(full,z,pix);
      }
    }
  }
}
